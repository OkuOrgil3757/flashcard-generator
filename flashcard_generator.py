"""
AI-powered flashcard generator using Groq API.
Generates multiple-choice questions from text content.
"""

import json
import os
from groq import Groq


def generate_flashcards(content: str, num_cards: int = 5) -> list[dict]:
    """
    Generate flashcards from text content using Groq API.

    Args:
        content: Text content to generate flashcards from
        num_cards: Number of flashcards to generate (default: 5)

    Returns:
        List of flashcard dictionaries with question, options, and correct_answer
    """
    api_key = os.environ.get('GROQ_API_KEY')
    if not api_key:
        raise ValueError("GROQ_API_KEY environment variable not set")

    client = Groq(api_key=api_key)

    # Truncate content if too long (to stay within token limits)
    max_content_length = 8000
    if len(content) > max_content_length:
        content = content[:max_content_length] + "..."

    prompt = f"""Based on the following text, generate {num_cards} multiple-choice flashcards for studying.

Each flashcard should have:
1. A clear question testing understanding of key concepts
2. Exactly 4 options (A, B, C, D)
3. Only 1 correct answer
4. 3 plausible but incorrect distractors

Return ONLY a valid JSON array with this exact structure (no markdown, no extra text):
[
  {{
    "question": "What is...?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct_answer": 0
  }}
]

The "correct_answer" field should be the index (0-3) of the correct option.

TEXT CONTENT:
{content}

Generate {num_cards} flashcards as a JSON array:"""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {
                "role": "system",
                "content": "You are a helpful educational assistant that creates high-quality flashcards. Always respond with valid JSON only, no markdown formatting."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.7,
        max_tokens=2000,
    )

    response_text = response.choices[0].message.content.strip()

    # Try to extract JSON from response
    flashcards = parse_json_response(response_text)

    # Validate flashcards structure
    validated_cards = validate_flashcards(flashcards)

    return validated_cards


def parse_json_response(response_text: str) -> list:
    """Parse JSON from LLM response, handling potential formatting issues."""
    # Try direct JSON parse first
    try:
        return json.loads(response_text)
    except json.JSONDecodeError:
        pass

    # Try to extract JSON array from response
    import re
    json_match = re.search(r'\[[\s\S]*\]', response_text)
    if json_match:
        try:
            return json.loads(json_match.group())
        except json.JSONDecodeError:
            pass

    raise ValueError("Failed to parse flashcards from AI response")


def validate_flashcards(flashcards: list) -> list[dict]:
    """Validate and normalize flashcard structure."""
    validated = []

    for card in flashcards:
        if not isinstance(card, dict):
            continue

        # Check required fields
        if 'question' not in card or 'options' not in card:
            continue

        # Ensure exactly 4 options
        options = card.get('options', [])
        if not isinstance(options, list) or len(options) != 4:
            continue

        # Ensure correct_answer is valid index
        correct_answer = card.get('correct_answer', 0)
        if not isinstance(correct_answer, int) or correct_answer < 0 or correct_answer > 3:
            correct_answer = 0

        validated.append({
            'question': str(card['question']),
            'options': [str(opt) for opt in options],
            'correct_answer': correct_answer
        })

    return validated


def ask_ai(question: str, context: str, flashcard: dict) -> str:
    """
    Ask AI a question about the flashcard content.

    Args:
        question: User's question
        context: Original document content
        flashcard: Current flashcard data

    Returns:
        AI's answer as a string
    """
    api_key = os.environ.get('GROQ_API_KEY')
    if not api_key:
        raise ValueError("GROQ_API_KEY environment variable not set")

    client = Groq(api_key=api_key)

    # Build context from flashcard
    flashcard_context = ""
    if flashcard:
        flashcard_context = f"""
Current Flashcard:
Question: {flashcard.get('question', '')}
Options: {', '.join(flashcard.get('options', []))}
Correct Answer: {flashcard.get('options', [])[flashcard.get('correct_answer', 0)] if flashcard.get('options') else ''}
"""

    # Truncate context if too long
    max_context_length = 4000
    if len(context) > max_context_length:
        context = context[:max_context_length] + "..."

    prompt = f"""You are a helpful educational assistant. A student is studying flashcards and has a question.

STUDY MATERIAL CONTEXT:
{context}

{flashcard_context}

STUDENT'S QUESTION:
{question}

Please provide a clear, detailed, and educational answer. Explain the concept thoroughly to help the student understand. If the question relates to the flashcard, explain why the correct answer is correct and why the other options are incorrect."""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {
                "role": "system",
                "content": "You are a helpful, patient educational tutor. Provide clear explanations that help students understand concepts deeply. Use examples when helpful."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.7,
        max_tokens=1000,
    )

    return response.choices[0].message.content.strip()
