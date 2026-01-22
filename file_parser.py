"""
Multi-format file parser for flashcard generator.
Supports PDF, DOCX, PPTX, TXT, and Markdown files.
"""

import os
from pathlib import Path


def parse_file(file_path: str) -> str:
    """
    Parse a file and extract its text content.

    Args:
        file_path: Path to the file to parse

    Returns:
        Extracted text content as a string

    Raises:
        ValueError: If file format is not supported
        FileNotFoundError: If file does not exist
    """
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")

    extension = Path(file_path).suffix.lower()

    parsers = {
        '.pdf': parse_pdf,
        '.docx': parse_docx,
        '.pptx': parse_pptx,
        '.txt': parse_txt,
        '.md': parse_markdown,
    }

    parser = parsers.get(extension)
    if parser is None:
        supported = ', '.join(parsers.keys())
        raise ValueError(f"Unsupported file format: {extension}. Supported formats: {supported}")

    return parser(file_path)


def parse_pdf(file_path: str) -> str:
    """Extract text from a PDF file using PyPDF2."""
    import PyPDF2

    text_parts = []
    with open(file_path, 'rb') as file:
        reader = PyPDF2.PdfReader(file)
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text_parts.append(page_text)

    return '\n\n'.join(text_parts)


def parse_docx(file_path: str) -> str:
    """Extract text from a DOCX file using python-docx."""
    import docx

    doc = docx.Document(file_path)
    paragraphs = [para.text for para in doc.paragraphs if para.text.strip()]
    return '\n\n'.join(paragraphs)


def parse_pptx(file_path: str) -> str:
    """Extract text from a PPTX file using python-pptx."""
    from pptx import Presentation

    prs = Presentation(file_path)
    text_parts = []

    for slide in prs.slides:
        slide_text = []
        for shape in slide.shapes:
            if hasattr(shape, "text") and shape.text.strip():
                slide_text.append(shape.text)
        if slide_text:
            text_parts.append('\n'.join(slide_text))

    return '\n\n'.join(text_parts)


def parse_txt(file_path: str) -> str:
    """Read text from a plain text file."""
    with open(file_path, 'r', encoding='utf-8') as file:
        return file.read()


def parse_markdown(file_path: str) -> str:
    """
    Extract text from a Markdown file.
    Strips markdown syntax and returns plain text.
    """
    import markdown
    from html import unescape
    import re

    with open(file_path, 'r', encoding='utf-8') as file:
        md_content = file.read()

    # Convert markdown to HTML
    html = markdown.markdown(md_content)

    # Strip HTML tags to get plain text
    text = re.sub(r'<[^>]+>', ' ', html)

    # Unescape HTML entities
    text = unescape(text)

    # Clean up extra whitespace
    text = re.sub(r'\s+', ' ', text).strip()

    return text


def get_supported_formats() -> list[str]:
    """Return list of supported file extensions."""
    return ['.pdf', '.docx', '.pptx', '.txt', '.md']
