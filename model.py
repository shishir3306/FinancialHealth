import pandas as pd
import numpy as np

from sklearn.ensemble import RandomForestClassifier
from sklearn.cluster import KMeans
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import accuracy_score, f1_score

FEATURES = [
    "founders_count",
    "founders_dif_nationality",
    "founders_entrepreneurial_background",
    "founders_male_count",
    "founders_female_count",
    "founders_degree",
    "university",
    "round_count",
    "investor_count",
    "lead_investor_count",
    "total_founding_amount",
    "last_round_investors_count",
    "last_raised_amount",
    "timelapse_until_fifth_year",
    "facebook",
    "twitter",
    "linkedin",
    "employs",
    "trade_name",
    "invention",
    "type_of_company",
    "startup_age"
]

class StartupModel:

    def __init__(self):
        self.model = None
        self.scaler = None
        self.kmeans = None
        self.feature_importance = None
        self.accuracy = None
        self.f1 = None

    def train(self, csv_path):

        df = pd.read_csv(csv_path)

        self.row_count = len(df)

        X = df[FEATURES]
        y = df["success"]

        self.scaler = MinMaxScaler()

        X_scaled = self.scaler.fit_transform(X)

        X_train, X_test, y_train, y_test = train_test_split(
            X_scaled,
            y,
            test_size=0.25,
            random_state=42
        )

        self.model = RandomForestClassifier(
            n_estimators=100,
            random_state=42
        )

        self.model.fit(X_train, y_train)

        predictions = self.model.predict(X_test)

        self.accuracy = accuracy_score(y_test, predictions)
        self.f1 = f1_score(y_test, predictions)

        self.feature_importance = [
            {
                "label": FEATURES[i],
                "value": float(v)
            }
            for i, v in enumerate(self.model.feature_importances_)
        ]

        self.feature_importance.sort(
            key=lambda x: x["value"],
            reverse=True
        )

        self.kmeans = KMeans(
            n_clusters=3,
            random_state=42
        )

        self.kmeans.fit(X_scaled)

    def predict(self, startup):

        values = [startup[f] for f in FEATURES]

        scaled = self.scaler.transform([values])

        probability = self.model.predict_proba(scaled)[0][1]

        label = int(probability >= 0.5)

        cluster = int(self.kmeans.predict(scaled)[0]) + 1

        contributions = []

        for i, feature in enumerate(FEATURES):

            contribution = (
                scaled[0][i] - 0.5
            ) * self.model.feature_importances_[i]

            contributions.append({
                "label": feature,
                "contribution": float(contribution)
            })

        contributions.sort(
            key=lambda x: abs(x["contribution"]),
            reverse=True
        )

        return {
            "probability": float(probability),
            "label": label,
            "nearestCluster": cluster,
            "contributions": contributions[:7]
        }