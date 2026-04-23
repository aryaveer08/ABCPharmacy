# ABC Pharmacy Medicine Management System

## Implementation Summary

This document outlines the complete implementation of the ABC Pharmacy medicine management application.

## Project Structure

### Models
- **Medicine.cs**: Contains the Medicine model with all required attributes:
  - Id (int)
  - FullName (string)
  - Notes (string)
  - ExpiryDate (DateTime)
  - Quantity (int)
  - Price (decimal)
  - Brand (string)

### Services
- **MedicineService.cs**: Data access layer that handles:
  - Reading/writing medicines to `medicines.json` file
  - CRUD operations (Create, Read, Update, Delete)
  - Search functionality
  - Thread-safe file operations using locks

### Controllers
- **MedicinesController.cs**: RESTful API controller providing endpoints:
  - `GET /api/medicines` - Get all medicines
  - `GET /api/medicines/{id}` - Get specific medicine
  - `GET /api/medicines/search?query=term` - Search medicines
  - `POST /api/medicines` - Add new medicine
  - `PUT /api/medicines/{id}` - Update medicine
  - `DELETE /api/medicines/{id}` - Delete medicine

- **HomeController.cs**: Updated with Medicines action method

### Views
- **Medicines.cshtml**: Main UI view containing:
  - Responsive table to display medicines
  - Search functionality with search box
  - Add/Edit modal dialog
  - Color-coded row highlighting based on:
    - **Red background**: Medicines expiring in less than 30 days
    - **Yellow background**: Medicines with quantity less than 10 units
  - Delete functionality
  - Color legend

### JavaScript
- **medicines.js**: Client-side logic for:
  - Loading medicines from API
  - Displaying medicines in grid format
  - Search functionality
  - Add new medicine modal
  - Edit existing medicine
  - Delete medicine with confirmation
  - Form validation
  - Alert notifications
  - XSS protection with HTML escaping

### Data Storage
- **medicines.json**: JSON file stored in `/Data/` directory containing medicine records

### Updated Files
- **Program.cs**: Registered MedicineService in dependency injection
- **_Layout.cshtml**: Added "Medicines" navigation link
- **HomeController.cs**: Added Medicines action method

## Features Implemented

### Functional Requirements ?
1. **Display medicines list** - Grid view showing all medicines
2. **Color indicators** 
   - Red: Expiry date < 30 days
   - Yellow: Quantity < 10 units
3. **Search capability** - Search by medicine name or brand

### Technical Requirements ?
1. **ASP.NET Core API** - RESTful API with complete CRUD operations
2. **JavaScript Framework** - Vanilla JavaScript with Bootstrap for UI
3. **JSON Storage** - Server-side JSON file persistence

## Usage

### Starting the Application
1. Navigate to the Medicines page from the navigation menu
2. View the list of all medicines with color-coded alerts

### Adding a Medicine
1. Click "Add New Medicine" button
2. Fill in the form fields:
   - Medicine Name (required)
   - Brand (required)
   - Quantity (required)
   - Price (required)
   - Expiry Date (required)
   - Notes (optional)
3. Click "Save Medicine"

### Searching Medicines
1. Enter a medicine name or brand in the search box
2. Click "Search" or press Enter
3. Click "Clear" to reset and view all medicines

### Editing a Medicine
1. Click "Edit" button on the medicine row
2. Update the fields as needed
3. Click "Save Medicine"

### Deleting a Medicine
1. Click "Delete" button on the medicine row
2. Confirm the deletion

## Data Format

Medicines are stored in JSON format:
```json
{
  "id": 1,
  "fullName": "Medicine Name",
  "notes": "Optional notes",
  "expiryDate": "2025-12-31",
  "quantity": 100,
  "price": 10.50,
  "brand": "Brand Name"
}
```

## Error Handling
- API returns appropriate HTTP status codes
- User-friendly error messages displayed on the UI
- Form validation before submission
- Thread-safe file operations

## Security Features
- HTML escaping to prevent XSS attacks
- Input validation on the client and server side
- Secure file operations with proper error handling

## Browser Compatibility
- Works with all modern browsers (Chrome, Firefox, Safari, Edge)
- Bootstrap 5 for responsive design
- ES6+ JavaScript features

## Sample Data
The application comes with sample medicines in `medicines.json` for testing purposes.
