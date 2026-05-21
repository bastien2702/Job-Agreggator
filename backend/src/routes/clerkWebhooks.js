// backend/routes/clerkWebhooks.js
const express = require('express');
const router = express.Router();
const { Webhook } = require('svix');
const pool = require('../config/db'); 

router.post('/', async (req, res, next) => {
  try {
    const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

    if (!WEBHOOK_SECRET) {
      console.error("❌ Erreur : CLERK_WEBHOOK_SECRET manquant dans le .env");
      return res.status(500).json({ error: "Le secret de webhook Clerk n'est pas configuré." });
    }

    const svix_id = req.headers["svix-id"];
    const svix_timestamp = req.headers["svix-timestamp"];
    const svix_signature = req.headers["svix-signature"];

    if (!svix_id || !svix_timestamp || !svix_signature) {
      console.error("❌ Erreur : Headers Svix manquants dans la requête");
      return res.status(400).json({ error: "Headers Svix manquants." });
    }

    const payload = req.body.toString(); 
    const wh = new Webhook(WEBHOOK_SECRET);
    let evt;

    try {
      evt = wh.verify(payload, {
        "svix-id": svix_id,
        "svix-timestamp": svix_timestamp,
        "svix-signature": svix_signature,
      });
    } catch (err) {
      console.error('❌ Erreur : Signature du webhook Clerk invalide !', err.message);
      return res.status(400).json({ error: "Signature invalide." });
    }

    const eventType = evt.type;
    const data = evt.data;

    console.log(`Événement Clerk reçu avec succès : ${eventType}`);

    if (eventType === 'user.created') {
      const { email_addresses } = data;
      
      let email = null;
      if (email_addresses && email_addresses.length > 0) {
        email = email_addresses[0].email_address;
      }

      console.log(`TENTATIVE D'AJOUT EN BDD -> Email Clerk: ${email}`);

      if (!email) {
        console.error("❌ Erreur : Impossible d'ajouter l'utilisateur, l'email est introuvable.");
        return res.status(400).json({ error: "Email manquant dans les données Clerk." });
      }

      try {
        const clerkId = data.id;

        const [existing] = await pool.query('SELECT id FROM users WHERE clerk_id = ? OR email = ?', [clerkId, email]);
        if (existing.length > 0) {
          console.log(`⚠️ L'utilisateur ${email} existe déjà dans MySQL. Synchronisation ignorée.`);
          return res.status(200).json({ success: true, message: "Déjà existant" });
        }

        await pool.query(
          'INSERT INTO users (clerk_id, email, password, role) VALUES (?, ?, ?, ?)',
          [clerkId, email, 'OAUTH_EXTERNAL_ACCOUNT', 'user']
        );

        console.log(`✅ Utilisateur ${email} (clerk_id: ${clerkId}) inséré AVEC SUCCÈS dans MySQL !`);
      } catch (dbError) {
        console.error("❌ Erreur fatale lors de l'insertion MySQL :", dbError.message);
        return res.status(500).json({ error: "Erreur d'insertion en base de données." });
      }
    }

    if (eventType === 'user.updated') {
      const clerkId = data.id;
      const { email_addresses } = data;
      
      let email = null;
      if (email_addresses && email_addresses.length > 0) {
        email = email_addresses[0].email_address;
      }

      console.log(`🔄 MISE À JOUR EN BDD -> ID Clerk: ${clerkId} | Nouvel Email: ${email}`);

      if (!email) {
        console.error("❌ Erreur lors de l'update : Nouvel e-mail introuvable.");
        return res.status(400).json({ error: "Email manquant pour la mise à jour." });
      }

      try {
        const [result] = await pool.query(
          'UPDATE users SET email = ? WHERE clerk_id = ?',
          [email, clerkId]
        );

        if (result.affectedRows === 0) {
          console.log(`⚠️ Aucun utilisateur trouvé en BDD avec le clerk_id: ${clerkId}. Tentative d'insertion à la place.`);
          await pool.query(
            'INSERT INTO users (clerk_id, email, password, role) VALUES (?, ?, ?, ?)',
            [clerkId, email, 'OAUTH_EXTERNAL_ACCOUNT', 'user']
          );
        } else {
          console.log(`✅ Base de données MySQL synchronisée ! Nouvel email appliqué : ${email}`);
        }
      } catch (dbError) {
        console.error("❌ Erreur lors de l'UPDATE MySQL :", dbError.message);
        return res.status(500).json({ error: "Erreur de mise à jour en base de données." });
      }
    }

    if (eventType === 'user.deleted') {
      const clerkId = data.id; 
      console.log(`🗑️ SUPPRESSION REÇUE -> Tentative de suppression du clerk_id: ${clerkId}`);

      try {
        const [result] = await pool.query(
          'DELETE FROM users WHERE clerk_id = ?',
          [clerkId]
        );

        if (result.affectedRows === 0) {
          console.log(`⚠️ Aucun utilisateur trouvé dans MySQL avec le clerk_id: ${clerkId} (Peut-être déjà supprimé).`);
        } else {
          console.log(`🗑️ ✅ Utilisateur avec le clerk_id ${clerkId} SUPPRIMÉ AVEC SUCCÈS de MySQL !`);
        }
      } catch (dbError) {
        console.error("❌ Erreur fatale lors du DELETE MySQL :", dbError.message);
        return res.status(500).json({ error: "Erreur de suppression en base de données." });
      }
    }

    return res.status(200).json({ success: true });

  } catch (error) {
    next(error);
  }
});

module.exports = router;