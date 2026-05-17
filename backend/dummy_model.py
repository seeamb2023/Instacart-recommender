class DummyPred:
    def __init__(self, est):
        self.est = float(est)


class DummySVD:
    def __init__(self, popularity_df):
        self.avg = {row["product_id"]: float(row["avg_rating"]) for _, row in popularity_df.iterrows()}
        self.global_avg = float(popularity_df["avg_rating"].mean()) if not popularity_df.empty else 3.5

    def predict(self, user_id, product_id):
        est = self.avg.get(product_id, self.global_avg)
        return DummyPred(est)
