export const SAMPLE_CODE = `// Try pasting your own code here!
// The art changes based on code complexity.

function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

function quickSort(arr) {
  if (arr.length <= 1) return arr;
  const pivot = arr[Math.floor(arr.length / 2)];
  const left = arr.filter(x => x < pivot);
  const middle = arr.filter(x => x === pivot);
  const right = arr.filter(x => x > pivot);
  return [...quickSort(left), ...middle, ...quickSort(right)];
}

function validateForm(data, rules, context) {
  const errors = [];
  for (const field of Object.keys(rules)) {
    const rule = rules[field];
    const value = data[field];
    if (rule.required && !value) {
      errors.push({ field, message: rule.message || "Required" });
    } else if (rule.pattern && !rule.pattern.test(value)) {
      errors.push({ field, message: "Invalid format" });
    }
    if (rule.minLength && value && value.length < rule.minLength) {
      errors.push({ field, message: "Too short" });
    }
  }
  return errors.length > 0 ? { valid: false, errors } : { valid: true };
}

async function fetchUserData(userId, options = {}) {
  const { retry = 3, timeout = 5000, cache = true } = options;
  let lastError = null;

  for (let attempt = 0; attempt < retry; attempt++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeout);

      const response = await fetch(\`/api/users/\${userId}\`, {
        signal: controller.signal,
        headers: { "Content-Type": "application/json" }
      });

      clearTimeout(timer);

      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        if (response.status === 429) {
          const retryAfter = parseInt(response.headers.get("Retry-After") || "1");
          await new Promise(r => setTimeout(r, retryAfter * 1000));
          continue;
        }
        if (response.status >= 500 && attempt < retry - 1) {
          await new Promise(r => setTimeout(r, 1000 * Math.pow(2, attempt)));
          continue;
        }
        throw new Error(\`HTTP \${response.status}\`);
      }

      const data = await response.json();

      if (data.profile) {
        if (data.profile.avatar) {
          data.profile.avatarUrl = \`https://cdn.example.com/\${data.profile.avatar}\`;
        }
        if (data.profile.settings && data.profile.settings.theme) {
          data.profile.resolvedTheme = data.profile.settings.theme;
        }
        if (data.profile.permissions) {
          for (const perm of data.profile.permissions) {
            if (perm.scope === "admin" && perm.active) {
              data.isAdmin = true;
            }
          }
        }
      }

      if (cache && data) {
        try {
          sessionStorage.setItem(\`user_\${userId}\`, JSON.stringify(data));
        } catch (storageError) {
          console.warn("Cache failed", storageError);
        }
      }

      return data;
    } catch (error) {
      lastError = error;
      if (error.name === "AbortError" && attempt < retry - 1) {
        continue;
      }
      if (attempt === retry - 1) throw lastError;
    }
  }
}

const add = (a, b) => a + b;

function greet(name) {
  return \`Hello, \${name}!\`;
}
`

export const SAMPLE_PYTHON = `# Python example - paste your own code!

def binary_search(arr, target):
    left, right = 0, len(arr) - 1
    while left <= right:
        mid = (left + right) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1

def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right)

def merge(left, right):
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    result.extend(left[i:])
    result.extend(right[j:])
    return result

def process_records(records, config, validator):
    results = []
    errors = []
    for i, record in enumerate(records):
        try:
            if not validator.is_valid(record):
                errors.append({"index": i, "reason": "validation"})
                continue
            if config.get("transform"):
                for rule in config["transform"]:
                    if rule["type"] == "map":
                        record = {rule["fn"](k): v for k, v in record.items()}
                    elif rule["type"] == "filter":
                        if not rule["fn"](record):
                            continue
            if config.get("deduplicate"):
                key = config["deduplicate"]["key"]
                if any(r.get(key) == record.get(key) for r in results):
                    errors.append({"index": i, "reason": "duplicate"})
                    continue
            if record.get("status") == "pending":
                if config.get("auto_approve") and record.get("score", 0) > 80:
                    record["status"] = "approved"
                elif config.get("escalate"):
                    record["status"] = "review"
                    record["reviewer"] = config["escalate"]["default_reviewer"]
            results.append(record)
        except Exception as e:
            errors.append({"index": i, "reason": str(e)})
    return {"results": results, "errors": errors, "total": len(records)}

def hello(name):
    return f"Hello, {name}!"
`
