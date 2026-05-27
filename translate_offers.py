import time
import mysql.connector
from langdetect import detect, LangDetectException
from groq import Groq

GROQ_API_KEY = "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"
BATCH_SIZE = 8

client = Groq(api_key=GROQ_API_KEY)

conn = mysql.connector.connect(
    host="127.0.0.1", port=3306,
    user="root", password="BastouLeClow",
    database="job_aggregator"
)
cursor = conn.cursor(dictionary=True)
cursor.execute("SELECT id, title, description FROM offers")
offers = cursor.fetchall()

def is_french(text: str) -> bool:
    try:
        return detect(text[:200]) == "fr"
    except LangDetectException:
        return True

to_translate = [o for o in offers if not is_french(f"{o['title']} {o['description'] or ''}")]
print(f"Total offres : {len(offers)} | A traduire : {len(to_translate)}")

def translate_batch(batch: list) -> list:
    lines = "\n".join(
        f"[{o['id']}] TITRE: {o['title'][:120]} | DESC: {(o['description'] or '')[:300]}"
        for o in batch
    )
    prompt = (
        "Traduis chaque offre d'emploi en français. "
        "Réponds UNIQUEMENT avec des lignes au format exact : [ID] TITRE: <titre traduit> | DESC: <description traduite>\n\n"
        + lines
    )
    resp = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=2048,
        temperature=0.1,
    )
    return resp.choices[0].message.content.strip().split("\n")

def parse_line(line: str):
    try:
        id_part, rest = line.split("]", 1)
        offer_id = int(id_part.replace("[", "").strip())
        rest = rest.strip()
        if "TITRE:" in rest and "| DESC:" in rest:
            title = rest.split("TITRE:")[1].split("| DESC:")[0].strip()
            desc = rest.split("| DESC:")[1].strip()
        elif "TITRE:" in rest:
            title = rest.split("TITRE:")[1].strip()
            desc = None
        else:
            return None
        return {"id": offer_id, "title": title, "desc": desc}
    except Exception:
        return None

updated = 0
errors = 0

for i in range(0, len(to_translate), BATCH_SIZE):
    batch = to_translate[i:i + BATCH_SIZE]
    try:
        lines = translate_batch(batch)
        for line in lines:
            parsed = parse_line(line)
            if not parsed:
                continue
            if parsed["desc"]:
                cursor.execute(
                    "UPDATE offers SET title=%s, description=%s WHERE id=%s",
                    (parsed["title"], parsed["desc"], parsed["id"])
                )
            else:
                cursor.execute(
                    "UPDATE offers SET title=%s WHERE id=%s",
                    (parsed["title"], parsed["id"])
                )
            updated += 1
        conn.commit()
        done = min(i + BATCH_SIZE, len(to_translate))
        print(f"  [{done}/{len(to_translate)}] {updated} traduits", end="\r")
        time.sleep(2)
    except Exception as e:
        errors += 1
        print(f"\n  Erreur batch {i}: {e}")
        time.sleep(5)

cursor.close()
conn.close()
print(f"\nTerminé : {updated} offres traduites, {errors} erreurs.")
