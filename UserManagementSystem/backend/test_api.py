"""Unit tests for User Management API"""

import json
import os
import tempfile
import unittest
from datetime import datetime

from app import create_app
from models.user import (
    create_user,
    delete_user,
    get_user_by_email,
    get_user_by_id,
    update_user,
)


class UserAPITestCase(unittest.TestCase):
    """Test cases for User Management API"""

    def setUp(self):
        """Set up test client and database"""
        self.db_fd, self.db_path = tempfile.mkstemp()
        os.environ["DATABASE_PATH"] = self.db_path

        self.app = create_app()
        self.client = self.app.test_client()

    def tearDown(self):
        """Clean up test database"""
        os.close(self.db_fd)
        os.unlink(self.db_path)

    # Health Check Tests
    def test_health_check(self):
        """Test API health check endpoint"""
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertEqual(data["status"], "ok")
        self.assertIn("message", data)

    # User Listing Tests
    def test_list_users_empty(self):
        """Test listing users when database is empty"""
        response = self.client.get("/api/users")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertEqual(len(data["data"]), 0)
        self.assertEqual(data["pagination"]["total"], 0)

    def test_list_users_with_pagination(self):
        """Test listing users with pagination"""
        # Create test users
        for i in range(15):
            create_user({
                "name": f"User {i}",
                "email": f"user{i}@example.com",
                "phone": "555-0000",
                "role": "User",
            })

        response = self.client.get("/api/users?page=1&per_page=10")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertEqual(len(data["data"]), 10)
        self.assertEqual(data["pagination"]["page"], 1)
        self.assertEqual(data["pagination"]["total"], 15)
        self.assertEqual(data["pagination"]["total_pages"], 2)

    def test_list_users_with_sorting(self):
        """Test listing users with sorting"""
        create_user({"name": "Alice", "email": "alice@example.com", "phone": "555-0001", "role": "Admin"})
        create_user({"name": "Bob", "email": "bob@example.com", "phone": "555-0002", "role": "User"})
        create_user({"name": "Charlie", "email": "charlie@example.com", "phone": "555-0003", "role": "User"})

        # Test sorting by name ascending
        response = self.client.get("/api/users?sort_by=name&sort_order=asc")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertEqual(data["data"][0]["name"], "Alice")
        self.assertEqual(data["data"][1]["name"], "Bob")
        self.assertEqual(data["data"][2]["name"], "Charlie")

    def test_list_users_with_search(self):
        """Test listing users with search"""
        create_user({"name": "Alice Smith", "email": "alice@example.com", "phone": "555-0001", "role": "Admin"})
        create_user({"name": "Bob Johnson", "email": "bob@example.com", "phone": "555-0002", "role": "User"})

        response = self.client.get("/api/users?search=alice")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertEqual(len(data["data"]), 1)
        self.assertEqual(data["data"][0]["name"], "Alice Smith")

    # User Creation Tests
    def test_create_user_success(self):
        """Test successful user creation"""
        payload = {
            "name": "John Doe",
            "email": "john@example.com",
            "phone": "555-0101",
            "role": "User",
        }
        response = self.client.post(
            "/api/users",
            data=json.dumps(payload),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201)
        data = json.loads(response.data)
        self.assertEqual(data["name"], "John Doe")
        self.assertEqual(data["email"], "john@example.com")
        self.assertIsNotNone(data["id"])

    def test_create_user_missing_name(self):
        """Test user creation with missing name"""
        payload = {"email": "john@example.com"}
        response = self.client.post(
            "/api/users",
            data=json.dumps(payload),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.data)
        self.assertIn("Name is required", data["message"])

    def test_create_user_invalid_email(self):
        """Test user creation with invalid email"""
        payload = {"name": "John", "email": "invalid-email"}
        response = self.client.post(
            "/api/users",
            data=json.dumps(payload),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.data)
        self.assertIn("Invalid email format", data["message"])

    def test_create_user_duplicate_email(self):
        """Test user creation with duplicate email"""
        create_user({"name": "John", "email": "john@example.com", "phone": "", "role": "User"})
        
        payload = {"name": "Jane", "email": "john@example.com"}
        response = self.client.post(
            "/api/users",
            data=json.dumps(payload),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 409)
        data = json.loads(response.data)
        self.assertIn("Email already exists", data["message"])

    # User Retrieval Tests
    def test_get_user_success(self):
        """Test retrieving a user by ID"""
        user = create_user({"name": "John", "email": "john@example.com", "phone": "555-0001", "role": "User"})
        response = self.client.get(f"/api/users/{user['id']}")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertEqual(data["id"], user["id"])
        self.assertEqual(data["name"], "John")

    def test_get_user_not_found(self):
        """Test retrieving a non-existent user"""
        response = self.client.get("/api/users/999")
        self.assertEqual(response.status_code, 404)
        data = json.loads(response.data)
        self.assertIn("User not found", data["message"])

    # User Update Tests
    def test_update_user_success(self):
        """Test successful user update"""
        user = create_user({"name": "John", "email": "john@example.com", "phone": "555-0001", "role": "User"})
        payload = {"name": "Jane", "role": "Admin"}
        response = self.client.put(
            f"/api/users/{user['id']}",
            data=json.dumps(payload),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertEqual(data["name"], "Jane")
        self.assertEqual(data["role"], "Admin")
        self.assertEqual(data["email"], "john@example.com")

    def test_update_user_not_found(self):
        """Test updating a non-existent user"""
        payload = {"name": "Jane"}
        response = self.client.put(
            "/api/users/999",
            data=json.dumps(payload),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 404)

    def test_update_user_duplicate_email(self):
        """Test updating user with duplicate email"""
        user1 = create_user({"name": "John", "email": "john@example.com", "phone": "", "role": "User"})
        user2 = create_user({"name": "Jane", "email": "jane@example.com", "phone": "", "role": "User"})

        payload = {"email": "john@example.com"}
        response = self.client.put(
            f"/api/users/{user2['id']}",
            data=json.dumps(payload),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 409)

    # User Deletion Tests
    def test_delete_user_success(self):
        """Test successful user deletion"""
        user = create_user({"name": "John", "email": "john@example.com", "phone": "", "role": "User"})
        response = self.client.delete(f"/api/users/{user['id']}")
        self.assertEqual(response.status_code, 200)

        # Verify user is deleted
        deleted_user = get_user_by_id(user["id"])
        self.assertIsNone(deleted_user)

    def test_delete_user_not_found(self):
        """Test deleting a non-existent user"""
        response = self.client.delete("/api/users/999")
        self.assertEqual(response.status_code, 404)


if __name__ == "__main__":
    unittest.main()
