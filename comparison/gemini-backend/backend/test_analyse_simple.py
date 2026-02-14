import requests
import json

API_URL = "http://127.0.0.1:8000/api/analyze/"

pyspark_code = """
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.getOrCreate()

df = spark.read.parquet("s3://bucket/sales")
users = spark.read.parquet("s3://bucket/users")

result = (
    df.join(users, "user_id")
      .groupBy("country")
      .agg(F.sum("amount").alias("total"))
      .repartition(200)
)

result.show()
"""

payload = {
    "code": pyspark_code
}

response = requests.post(
    API_URL,
    data=json.dumps(payload),
    headers={"Content-Type": "application/json"}
)

print("Status:", response.status_code)
print("Response:", response.json())