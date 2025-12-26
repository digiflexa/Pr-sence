from flask import Flask, jsonify, request, send_from_directory
import sqlite3
from datetime import datetime

app = Flask(__name__)

def connect_db():
    return sqlite3.connect("database.db")

@app.route("/")
def home():
    return send_from_directory("frontend", "index.html")

@app.route("/presence")
def presence_page():
    return send_from_directory("frontend", "presence.html")

@app.route("/dashboard")
def dashboard_page():
    return send_from_directory("frontend", "dashboard.html")

@app.route("/dashboard/presences", methods=["GET"])
def get_presences():
    conn = connect_db()
    cur = conn.cursor()

    cur.execute("""
        SELECT students.matricule, students.nom, students.filiere,
               presence.date, presence.heure
        FROM presence
        JOIN students ON presence.matricule = students.matricule
        ORDER BY presence.date DESC, presence.heure DESC
    """)

    rows = cur.fetchall()
    conn.close()

    presences = []
    for row in rows:
        presences.append({
            "matricule": row[0],
            "nom": row[1],
            "filiere": row[2],
            "date": row[3],
            "heure": row[4]
        })

    return jsonify(presences)

@app.route("/<path:path>")
def static_files(path):
    return send_from_directory("frontend", path)

if __name__ == "__main__":
    app.run(debug=True)
