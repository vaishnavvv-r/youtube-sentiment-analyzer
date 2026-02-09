import json
import re
from typing import Any, List, Optional, Type
from pydantic import BaseModel


def clean_json_text(text: str) -> str:
    """Clean LLM output to extract valid JSON."""
    text = text.strip()

    # Remove markdown code blocks
    if text.startswith("```json"):
        text = text[7:]
    elif text.startswith("```"):
        text = text[3:]
    if text.endswith("```"):
        text = text[:-3]

    text = text.strip()

    # Try to find JSON array or object
    json_match = re.search(r'(\[[\s\S]*\]|\{[\s\S]*\})', text)
    if json_match:
        text = json_match.group(1)

    # Fix common LLM JSON issues
    text = re.sub(r',\s*([}\]])', r'\1', text)  # Remove trailing commas
    text = text.replace("'", '"')  # Replace single quotes

    return text.strip()


def parse_output(text: str, schema: Optional[Type[BaseModel]] = None) -> Any:
    """Parse LLM output into a Python object, optionally validating against a schema."""
    cleaned = clean_json_text(text)

    try:
        result = json.loads(cleaned)
    except json.JSONDecodeError:
        # Attempt auto-repair: try line-by-line
        lines = cleaned.split('\n')
        repaired = []
        for line in lines:
            line = line.strip()
            if line:
                repaired.append(line)
        try:
            result = json.loads('\n'.join(repaired))
        except json.JSONDecodeError:
            return None

    if schema and isinstance(result, dict):
        try:
            return schema(**result).model_dump()
        except Exception:
            return result

    return result


def parse_json_array(text: str, schema: Optional[Type[BaseModel]] = None) -> List[Any]:
    """Parse LLM output expecting a JSON array."""
    result = parse_output(text)

    if result is None:
        return []

    if not isinstance(result, list):
        if isinstance(result, dict):
            # Check for common wrapper keys
            for key in ['results', 'data', 'items', 'comments', 'products']:
                if key in result and isinstance(result[key], list):
                    result = result[key]
                    break
            else:
                result = [result]
        else:
            return []

    if schema:
        validated = []
        for item in result:
            if isinstance(item, dict):
                try:
                    validated.append(schema(**item).model_dump())
                except Exception:
                    validated.append(item)
            else:
                validated.append(item)
        return validated

    return result
