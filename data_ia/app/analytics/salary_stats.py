import pandas as pd

def get_salary_stats(offers):
    df = pd.DataFrame(offers)
    df = df.dropna(subset=["salary_min", "salary_max"])
    return {
    "salary_min": df["salary_min"].min(),
    "salary_max": df["salary_max"].max(),
    "salary_mean": df["salary_min"].mean(),
    "salary_median": df["salary_min"].median()
}