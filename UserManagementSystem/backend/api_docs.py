"""API Documentation and Swagger specifications"""

SWAGGER_SPEC = {
    "swagger": "2.0",
    "info": {
        "title": "User Management API",
        "version": "1.0.0",
        "description": "RESTful API for managing users with CRUD operations, pagination, sorting, and search",
    },
    "basePath": "/api",
    "schemes": ["http", "https"],
    "consumes": ["application/json"],
    "produces": ["application/json"],
    "paths": {
        "/health": {
            "get": {
                "summary": "Health check",
                "description": "Verify if the API is running",
                "operationId": "health_check",
                "responses": {
                    "200": {
                        "description": "API is healthy",
                        "schema": {
                            "type": "object",
                            "properties": {
                                "status": {"type": "string"},
                                "message": {"type": "string"},
                            },
                        },
                    }
                },
            }
        },
        "/users": {
            "get": {
                "summary": "List all users",
                "description": "Get paginated, sorted, and filtered list of users",
                "operationId": "list_users",
                "parameters": [
                    {
                        "name": "page",
                        "in": "query",
                        "type": "integer",
                        "default": 1,
                        "description": "Page number (starts at 1)",
                    },
                    {
                        "name": "per_page",
                        "in": "query",
                        "type": "integer",
                        "default": 10,
                        "description": "Items per page (max 100)",
                    },
                    {
                        "name": "sort_by",
                        "in": "query",
                        "type": "string",
                        "enum": ["id", "name", "email", "phone", "role", "created_at", "updated_at"],
                        "default": "created_at",
                        "description": "Column to sort by",
                    },
                    {
                        "name": "sort_order",
                        "in": "query",
                        "type": "string",
                        "enum": ["asc", "desc"],
                        "default": "desc",
                        "description": "Sort order (ascending or descending)",
                    },
                    {
                        "name": "search",
                        "in": "query",
                        "type": "string",
                        "description": "Search by name, email, phone, or role",
                    },
                ],
                "responses": {
                    "200": {
                        "description": "List of users with pagination info",
                        "schema": {
                            "type": "object",
                            "properties": {
                                "data": {
                                    "type": "array",
                                    "items": {"$ref": "#/definitions/User"},
                                },
                                "pagination": {
                                    "type": "object",
                                    "properties": {
                                        "page": {"type": "integer"},
                                        "per_page": {"type": "integer"},
                                        "total": {"type": "integer"},
                                        "total_pages": {"type": "integer"},
                                    },
                                },
                            },
                        },
                    }
                },
            },
            "post": {
                "summary": "Create a new user",
                "description": "Create a new user with provided details",
                "operationId": "create_user",
                "parameters": [
                    {
                        "name": "body",
                        "in": "body",
                        "required": True,
                        "schema": {"$ref": "#/definitions/UserInput"},
                    }
                ],
                "responses": {
                    "201": {
                        "description": "User created successfully",
                        "schema": {"$ref": "#/definitions/User"},
                    },
                    "400": {"description": "Invalid input"},
                    "409": {"description": "Email already exists"},
                },
            },
        },
        "/users/{id}": {
            "get": {
                "summary": "Get user by ID",
                "operationId": "get_user",
                "parameters": [
                    {
                        "name": "id",
                        "in": "path",
                        "type": "integer",
                        "required": True,
                        "description": "User ID",
                    }
                ],
                "responses": {
                    "200": {
                        "description": "User details",
                        "schema": {"$ref": "#/definitions/User"},
                    },
                    "404": {"description": "User not found"},
                },
            },
            "put": {
                "summary": "Update user",
                "operationId": "update_user",
                "parameters": [
                    {
                        "name": "id",
                        "in": "path",
                        "type": "integer",
                        "required": True,
                    },
                    {
                        "name": "body",
                        "in": "body",
                        "schema": {"$ref": "#/definitions/UserInput"},
                    },
                ],
                "responses": {
                    "200": {
                        "description": "User updated",
                        "schema": {"$ref": "#/definitions/User"},
                    },
                    "404": {"description": "User not found"},
                },
            },
            "delete": {
                "summary": "Delete user",
                "operationId": "delete_user",
                "parameters": [
                    {
                        "name": "id",
                        "in": "path",
                        "type": "integer",
                        "required": True,
                    }
                ],
                "responses": {
                    "200": {"description": "User deleted"},
                    "404": {"description": "User not found"},
                },
            },
        },
    },
    "definitions": {
        "User": {
            "type": "object",
            "properties": {
                "id": {"type": "integer"},
                "name": {"type": "string"},
                "email": {"type": "string"},
                "phone": {"type": "string"},
                "role": {"type": "string"},
                "created_at": {"type": "string"},
                "updated_at": {"type": "string"},
            },
        },
        "UserInput": {
            "type": "object",
            "required": ["name", "email"],
            "properties": {
                "name": {"type": "string"},
                "email": {"type": "string"},
                "phone": {"type": "string"},
                "role": {"type": "string", "default": "User"},
            },
        },
    },
}
