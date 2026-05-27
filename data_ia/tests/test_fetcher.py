import unittest
from unittest.mock import patch, MagicMock
from app.ingestion.fetcher import fetch_offers


class TestFetchOffers(unittest.TestCase):

    @patch('app.ingestion.fetcher.httpx.get')
    def test_returns_list(self, mock_get):
        mock_response = MagicMock()
        mock_response.json.return_value = {
            'values': [
                {'title': 'Dev Python', 'company': 'Acme', 'location': 'Paris'},
                {'title': 'Dev JS', 'company': 'Corp', 'location': 'Lyon'},
            ]
        }
        mock_get.return_value = mock_response

        result = fetch_offers(page=1)
        self.assertIsInstance(result, list)

    @patch('app.ingestion.fetcher.httpx.get')
    def test_first_element_has_expected_keys(self, mock_get):
        mock_response = MagicMock()
        mock_response.json.return_value = {
            'values': [
                {'title': 'Dev Python', 'company': 'Acme', 'location': 'Paris'},
            ]
        }
        mock_get.return_value = mock_response

        result = fetch_offers(page=1)
        self.assertGreater(len(result), 0)
        self.assertIn('title', result[0])
        self.assertIn('company', result[0])
        self.assertIn('location', result[0])

    @patch('app.ingestion.fetcher.httpx.get')
    def test_page_param_is_passed(self, mock_get):
        mock_response = MagicMock()
        mock_response.json.return_value = {'values': []}
        mock_get.return_value = mock_response

        fetch_offers(page=3)
        call_kwargs = mock_get.call_args[1]
        self.assertEqual(call_kwargs['params']['page'], 3)

    @patch('app.ingestion.fetcher.httpx.get')
    def test_empty_values_returns_empty_list(self, mock_get):
        mock_response = MagicMock()
        mock_response.json.return_value = {'values': []}
        mock_get.return_value = mock_response

        result = fetch_offers(page=1)
        self.assertEqual(result, [])


if __name__ == '__main__':
    unittest.main()
