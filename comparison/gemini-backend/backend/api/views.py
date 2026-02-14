import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import google.generativeai as genai
from .models import CodeComparison3
#use uuid to generate a unique id for the code comparison
import uuid
import ast
from .models import (
    CodeSubmission,
    ASTSnapshot,
    WorkloadSignals,
    WorkloadProfile
)


# 🔴 HARD-CODED API KEY (DEV ONLY)
genai.configure(api_key="AIzaSyDfEHG6CeaMA97DPYUn956XPVbX8vuDAPA")

# selected_model = "gemini-2.5-flash"
# model = genai.GenerativeModel(selected_model)


@csrf_exempt
def chat(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST only"}, status=405)

    try:
        data = json.loads(request.body.decode("utf-8"))
        question = data["prompt"]["question"]
        code = data["prompt"]["code"]
        user_requested_model = data["prompt"]["model"]
        if user_requested_model:
            selected_model = user_requested_model


        model = genai.GenerativeModel(selected_model)

        prompt_text = f"""
        Question:
        {question}

        Code:
        {code}

        Please review the code and answer the question.
        """

        response = model.generate_content(prompt_text)
        message_id = str(uuid.uuid4())
        code_comparison = CodeComparison3.objects.create(message_id=message_id, question=question, code=code, user_requested_model=user_requested_model, response=response.text)
        return JsonResponse({
            "reply": response.text
        })

    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)

    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


@csrf_exempt
def pyspark_ast(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST only"}, status=405)

    try:
        data = json.loads(request.body.decode("utf-8"))
        code = data.get("code")

        if not code:
            return JsonResponse({"error": "No code provided"}, status=400)

        tree = ast.parse(code)

        ast_dump = ast.dump(tree, indent=2)

        return JsonResponse({
            "ast": ast_dump
        })

    except SyntaxError as e:
        return JsonResponse({
            "error": "Syntax error in code",
            "details": str(e)
        }, status=400)

    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

def extract_workload_signals(tree):
    signals = {
        "join_count": 0,
        "groupby_count": 0,
        "repartition_count": 0,
        "has_broadcast_join": False,
        "estimated_shuffle_points": 0,
    }

    for node in ast.walk(tree):
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
            name = node.func.attr.lower()

            if name == "join":
                signals["join_count"] += 1
                signals["estimated_shuffle_points"] += 2

            elif name == "groupby":
                signals["groupby_count"] += 1
                signals["estimated_shuffle_points"] += 2

            elif name in ("repartition", "coalesce"):
                signals["repartition_count"] += 1
                signals["estimated_shuffle_points"] += 1

            elif name == "broadcast":
                signals["has_broadcast_join"] = True

    return signals

def classify_workload(signals):
    score = (
        signals["join_count"] * 2 +
        signals["groupby_count"] * 2 +
        signals["repartition_count"]
    )

    if score <= 2:
        return ("low", ["simple-etl"], 0.90)
    elif score <= 6:
        return ("medium", ["aggregation-heavy"], 0.80)
    else:
        return ("high", ["shuffle-heavy", "join-heavy"], 0.70)

@csrf_exempt
def analyze_pyspark_code(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST only"}, status=405)

    try:
        payload = json.loads(request.body.decode("utf-8"))
        code = payload.get("code")

        if not code:
            return JsonResponse({"error": "No code provided"}, status=400)

        # STEP 1: Save code submission
        submission = CodeSubmission.objects.create(
            uploaded_code=code,
            language="python",
            framework="pyspark"
        )

        # STEP 2: Parse & save AST
        tree = ast.parse(code)
        ast_dump = ast.dump(tree, indent=2)

        ASTSnapshot.objects.create(
            submission=submission,
            ast_dump=ast_dump,
            parser_version="python-ast-v1"
        )

        # STEP 3: Extract workload signals
        signals = extract_workload_signals(tree)

        WorkloadSignals.objects.create(
            submission=submission,
            join_count=signals["join_count"],
            groupby_count=signals["groupby_count"],
            repartition_count=signals["repartition_count"],
            has_broadcast_join=signals["has_broadcast_join"],
            estimated_shuffle_points=signals["estimated_shuffle_points"],
        )

        # STEP 4: Create workload profile
        complexity, labels, confidence = classify_workload(signals)

        WorkloadProfile.objects.create(
            submission=submission,
            complexity_level=complexity,
            profile_labels=labels,
            confidence_score=confidence
        )

        return JsonResponse({
            "submission_id": str(submission.submission_id),
            "status": "analyzed",
            "complexity": complexity,
            "labels": labels
        })

    except SyntaxError as e:
        return JsonResponse({
            "error": "Invalid Python syntax",
            "details": str(e)
        }, status=400)

    except Exception as e:
        return JsonResponse({
            "error": "Internal error",
            "details": str(e)
        }, status=500)
