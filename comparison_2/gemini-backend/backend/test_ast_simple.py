import requests
import json

code = """
from pyspark.sql import SparkSession

spark = SparkSession.builder.getOrCreate()
df = spark.read.parquet("s3://bucket/data")
df2 = df.filter(df.price > 100).groupBy("category").count()
"""

response = requests.post(
    "http://127.0.0.1:8000/api/pyspark_ast/",
    headers={"Content-Type": "application/json"},
    data=json.dumps({"code": code})
)

print("Status code:", response.status_code)
print("Raw response text:\n", response.text)