from django.db import models
from django.contrib.postgres.fields import ArrayField
import uuid

class CodeComparison3(models.Model):
    message_id = models.CharField(max_length=200, null=True, blank=True)
    question = models.CharField(max_length=200)
    code = models.TextField()
    user_requested_model = models.TextField(null=True, blank=True)
    response = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = True                 # Ensures Django handles migrations
        db_table = '"comparison"."code_comparisons3"'    # Custom table name

class CodeSubmission(models.Model):
    submission_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user_id = models.CharField(max_length=255, null=True, blank=True)
    uploaded_code = models.TextField()
    language = models.CharField(max_length=50, default="python")
    framework = models.CharField(max_length=50, default="pyspark")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = True
        db_table = '"comparison"."code_submission"'

class ASTSnapshot(models.Model):
    ast_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    submission = models.ForeignKey(CodeSubmission, on_delete=models.CASCADE)
    ast_dump = models.TextField()
    parser_version = models.CharField(max_length=50)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = True
        db_table = '"comparison"."ast_snapshot"'


class WorkloadSignals(models.Model):
    submission = models.OneToOneField(CodeSubmission, on_delete=models.CASCADE)

    join_count = models.IntegerField(default=0)
    has_broadcast_join = models.BooleanField(default=False)
    repartition_count = models.IntegerField(default=0)
    groupby_count = models.IntegerField(default=0)
    window_function_count = models.IntegerField(default=0)

    read_formats = ArrayField(models.CharField(max_length=50), default=list)
    write_formats = ArrayField(models.CharField(max_length=50), default=list)

    estimated_shuffle_points = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = True
        db_table = '"comparison"."workload_signals"'

class WorkloadProfile(models.Model):
    submission = models.OneToOneField(CodeSubmission, on_delete=models.CASCADE)

    profile_labels = ArrayField(models.CharField(max_length=100))
    complexity_level = models.CharField(
        max_length=20,
        choices=[
            ("low", "Low"),
            ("medium", "Medium"),
            ("high", "High")
        ]
    )
    confidence_score = models.FloatField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = True
        db_table = '"comparison"."workload_profile"'


class PlatformScore(models.Model):
    submission = models.ForeignKey(CodeSubmission, on_delete=models.CASCADE)

    platform = models.CharField(
        max_length=50,
        choices=[
            ("emr", "EMR"),
            ("emr_serverless", "EMR Serverless"),
            ("glue", "AWS Glue"),
            ("databricks", "Databricks")
        ]
    )

    base_score = models.FloatField()
    final_score = models.FloatField()
    scoring_version = models.CharField(max_length=50)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = True
        db_table = '"comparison"."platform_scores"'
        unique_together = ("submission", "platform")


class RecommendationExplanation(models.Model):
    submission = models.ForeignKey(CodeSubmission, on_delete=models.CASCADE)

    platform = models.CharField(max_length=50)
    explanation_points = ArrayField(models.TextField())
    risk_flags = ArrayField(models.CharField(max_length=100), default=list)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = True
        db_table = '"comparison"."recommendation_explanation"'