"""What the assistant is told, checked on the saved copy of the content.
Run in backend/ after a local site build: python3 -m unittest test_knowledge
"""
import json
import unittest
from pathlib import Path

import knowledge

DATA = json.loads((Path(__file__).parent / 'portfolio.snapshot.json').read_text())


class Knowledge(unittest.TestCase):
    def test_sources_open_the_right_page(self):
        s = knowledge.sections(DATA)
        self.assertEqual(s['mukhauta'][1], '/work/mukhauta')
        self.assertEqual(s['dailydiff'][1], '/work/dailydiff')
        self.assertEqual(s['paisawise'][1], '/work#paisawise')

    def test_the_prompt_names_the_new_flagships_and_not_the_journal(self):
        prompt = knowledge.system_prompt(DATA)
        self.assertIn('five flagships (Mukhauta, DailyDiff, ResearchOS, PaisaWise, PromptVault)', prompt)
        self.assertNotIn('only project with a case study', prompt)
        self.assertNotIn('journal', prompt.lower())


if __name__ == '__main__':
    unittest.main()
