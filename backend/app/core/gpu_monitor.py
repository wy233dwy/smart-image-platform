import subprocess


def get_gpu_info():
    try:
        result = subprocess.run(
            [
                "nvidia-smi",
                "--query-gpu=name,memory.total,memory.used,memory.free",
                "--format=csv,noheader,nounits",
            ],
            capture_output=True,
            text=True,
            timeout=5,
        )
        parts = result.stdout.strip().split(", ")
        return {
            "name": parts[0],
            "memory_total_mb": int(float(parts[1])),
            "memory_used_mb": int(float(parts[2])),
            "memory_free_mb": int(float(parts[3])),
        }
    except Exception:
        return {
            "name": "N/A",
            "memory_total_mb": 0,
            "memory_used_mb": 0,
            "memory_free_mb": 0,
        }
