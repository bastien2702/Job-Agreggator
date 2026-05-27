
import unittest
from app.ai.evaluator import evaluate_offer


class TestEvaluateOffer(unittest.TestCase):

    def test_bon_score_3_skills_candidate_has_2(self):
        offer = {'skills': ['Python', 'Docker', 'SQL']}
        result = evaluate_offer(offer, ['Python', 'Docker'])
        self.assertAlmostEqual(result['score'], 66.7)
        self.assertEqual(result['level'], 'Bon')

    def test_zero_score_no_skills(self):
        offer = {'skills': []}
        result = evaluate_offer(offer, ['Python', 'Docker'])
        self.assertEqual(result['score'], 0.0)

    def test_excellent_candidate_has_all_skills(self):
        offer = {'skills': ['Python', 'Docker', 'SQL']}
        result = evaluate_offer(offer, ['Python', 'Docker', 'SQL'])
        self.assertEqual(result['score'], 100.0)
        self.assertEqual(result['level'], 'Excellent')

    def test_skills_as_comma_string(self):
        offer = {'skills': 'Python,Docker'}
        result = evaluate_offer(offer, ['Python', 'Docker'])
        self.assertEqual(result['score'], 100.0)
        self.assertEqual(result['level'], 'Excellent')


if __name__ == '__main__':
    unittest.main()
