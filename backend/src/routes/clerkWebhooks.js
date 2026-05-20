// backend/routes/clerkWebhooks.js
const express = require('express');
const router = express.Router();
const { Webhook } = require('svix');
// 🔌 On importe ton pool MySQL exactement comme dans ton auth.js
const pool = require('../config/db'); 

router.post('/', async (req, res, next) => {
  try {
    const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

    if (!WEBHOOK_SECRET) {
      console.error("❌ Erreur : CLERK_WEBHOOK_SECRET manquant dans le .env");
      return res.status(500).json({ error: "Le secret de webhook Clerk n'est pas configuré." });
    }

    // 1. Récupération des headers Svix pour la sécurité
    const svix_id = req.headers["svix-id"];
    const svix_timestamp = req.headers["svix-timestamp"];
    const svix_signature = req.headers["svix-signature"];

    if (!svix_id || !svix_timestamp || !svix_signature) {
      console.error("❌ Erreur : Headers Svix manquants dans la requête");
      return res.status(400).json({ error: "Headers Svix manquants." });
    }

    // Le body est un Buffer grâce à express.raw() dans app.js
    const payload = req.body.toString(); 
    const wh = new Webhook(WEBHOOK_SECRET);
    let evt;

    // 2. Vérification de la signature du webhook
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

    console.log(`📩 Événement Clerk reçu avec succès : ${eventType}`);

    // 3. Gestion de la CRÉATION d'un utilisateur (Google, Microsoft, Apple, etc.)
    if (eventType === 'user.created') {
      const { email_addresses } = data;
      
      // Extraction sécurisée de l'adresse email
      let email = null;
      if (email_addresses && email_addresses.length > 0) {
        email = email_addresses[0].email_address;
      }

      console.log(`🚀 TENTATIVE D'AJOUT EN BDD -> Email Clerk: ${email}`);

      if (!email) {
        console.error("❌ Erreur : Impossible d'ajouter l'utilisateur, l'email est introuvable.");
        return res.status(400).json({ error: "Email manquant dans les données Clerk." });
      }

      try {
        // 🔍 Éviter les doublons (au cas où l'utilisateur clique plusieurs fois)
        const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
          console.log(`⚠️ L'utilisateur ${email} existe déjà dans MySQL. Synchronisation ignorée.`);
          return res.status(200).json({ success: true, message: "Déjà existant" });
        }

        // 🔥 INSERSION RÉELLE AVEC TON POOL MYSQL
        // Comme Google/Apple/Microsoft ne donnent pas de mot de passe, on écrit 'OAUTH_EXTERNAL_ACCOUNT'
        await pool.query(
          'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
          [email, 'OAUTH_EXTERNAL_ACCOUNT', 'user']
        );
        
        console.log(`✅ Utilisateur social ${email} inséré AVEC SUCCÈS dans MySQL !`);
      } catch (dbError) {
        console.error("❌ Erreur fatale lors de l'insertion MySQL :", dbError.message);
        return res.status(500).json({ error: "Erreur d'insertion en base de données." });
      }
    }

    // 4. Gestion de la MISE À JOUR de l'utilisateur
    if (eventType === 'user.updated') {
      const { email_addresses } = data;
      const email = email_addresses[0]?.email_address;
      console.log(`🔄 MISE À JOUR EN BDD -> Nouvel Email: ${email}`);
    }

    // Réponse obligatoire à Clerk
    return res.status(200).json({ success: true });

  } catch (error) {
    next(error);
  }
});

module.exports = router;