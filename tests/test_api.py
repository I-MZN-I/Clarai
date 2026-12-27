import io
import unittest
from unittest.mock import patch
from fastapi import HTTPException
from backend.main import Prompt, intent


class IntentTest(unittest.TestCase):
    @patch("backend.main.urlopen")
    def test_allowed(self, call):
        call.return_value = io.BytesIO(b'{"message":{"content":"{\\"metric\\":\\"pass\\"}"}}')
        self.assertEqual(intent(Prompt(question="pass rates")), {"metric": "pass"})

    @patch("backend.main.urlopen")
    def test_reject_invalid(self, call):
        call.return_value = io.BytesIO(b'{"message":{"content":"{}"}}')
        with self.assertRaises(HTTPException):
            intent(Prompt(question="test"))
