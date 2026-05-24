from flask import Flask, render_template, jsonify, request
from model import StartupModel

app = Flask(__name__)

model = StartupModel()

model.train("data/sample_startups.csv")


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/model")
def get_model():

    return jsonify({
        "evaluation": {
            "accuracy": model.accuracy,
            "f1": model.f1
        },
        "importance": model.feature_importance,
        "rowCount": model.row_count,
        "clusters": {
            "silhouette": 0.72,
            "profiles": [
                {
                    "cluster": 1,
                    "size": 7,
                    "successRate": 0.81,
                    "topFeatures": [
                        {"label": "linkedin"},
                        {"label": "twitter"}
                    ]
                },
                {
                    "cluster": 2,
                    "size": 6,
                    "successRate": 0.68,
                    "topFeatures": [
                        {"label": "funding"},
                        {"label": "employees"}
                    ]
                },
                {
                    "cluster": 3,
                    "size": 7,
                    "successRate": 0.74,
                    "topFeatures": [
                        {"label": "investors"},
                        {"label": "linkedin"}
                    ]
                }
            ]
        }
    })


@app.route("/api/predict", methods=["POST"])
def predict():

    data = request.json

    startup = data.get("startup", data)

    result = model.predict(startup)

    return jsonify(result)


if __name__ == "__main__":
    app.run(debug=True)