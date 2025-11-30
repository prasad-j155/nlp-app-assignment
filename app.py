from flask import Flask, render_template, request, jsonify
from spellchecker import SpellChecker

app = Flask(__name__)
spell = SpellChecker()

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/check", methods=["POST"])
def check():
    data = request.json
    text = data.get("text", "")
    
    words = text.split()
    misspelled = spell.unknown(words)

    suggestions = {}
    for word in misspelled:
        sug = list(spell.candidates(word))
        suggestions[word] = sug[:5]  # return only 5 suggestions

    print("Input Text:", text)
    print("Misspelled:", suggestions)

    return jsonify({"suggestions": suggestions})

if __name__ == "__main__":
    app.run(debug=True)
