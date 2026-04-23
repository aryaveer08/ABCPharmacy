using ABCPharmacy.Models;
using System.Text.Json;

namespace ABCPharmacy.Services
{
    public interface IMedicineService
    {
        Task<List<Medicine>> GetAllMedicinesAsync();
        Task<Medicine?> GetMedicineByIdAsync(int id);
        Task<Medicine> AddMedicineAsync(Medicine medicine);
        Task<Medicine> UpdateMedicineAsync(int id, Medicine medicine);
        Task<bool> DeleteMedicineAsync(int id);
        Task<List<Medicine>> SearchMedicinesAsync(string searchTerm);
    }

    public class MedicineService : IMedicineService
    {
        private readonly string _dataFilePath;
        private static readonly object _lockObject = new object();
        private const string DataFileName = "medicines.json";

        public MedicineService(IWebHostEnvironment environment)
        {
            var dataDirectory = Path.Combine(environment.ContentRootPath, "Data");
            if (!Directory.Exists(dataDirectory))
            {
                Directory.CreateDirectory(dataDirectory);
            }
            _dataFilePath = Path.Combine(dataDirectory, DataFileName);
        }

        public async Task<List<Medicine>> GetAllMedicinesAsync()
        {
            try
            {
                lock (_lockObject)
                {
                    if (!File.Exists(_dataFilePath))
                    {
                        return new List<Medicine>();
                    }

                    var jsonContent = File.ReadAllText(_dataFilePath);
                    if (string.IsNullOrWhiteSpace(jsonContent))
                    {
                        return new List<Medicine>();
                    }

                    var medicines = JsonSerializer.Deserialize<List<Medicine>>(jsonContent, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
                    return medicines ?? new List<Medicine>();
                }
            }
            catch (Exception)
            {
                return new List<Medicine>();
            }
        }

        public async Task<Medicine?> GetMedicineByIdAsync(int id)
        {
            var medicines = await GetAllMedicinesAsync();
            return medicines.FirstOrDefault(m => m.Id == id);
        }

        public async Task<Medicine> AddMedicineAsync(Medicine medicine)
        {
            lock (_lockObject)
            {
                var medicines = GetAllMedicinesAsync().Result;
                medicine.Id = medicines.Any() ? medicines.Max(m => m.Id) + 1 : 1;
                medicines.Add(medicine);
                SaveMedicinesToFile(medicines);
            }
            return medicine;
        }

        public async Task<Medicine> UpdateMedicineAsync(int id, Medicine medicine)
        {
            lock (_lockObject)
            {
                var medicines = GetAllMedicinesAsync().Result;
                var existingMedicine = medicines.FirstOrDefault(m => m.Id == id);
                if (existingMedicine == null)
                {
                    throw new KeyNotFoundException($"Medicine with id {id} not found");
                }

                existingMedicine.FullName = medicine.FullName;
                existingMedicine.Notes = medicine.Notes;
                existingMedicine.ExpiryDate = medicine.ExpiryDate;
                existingMedicine.Quantity = medicine.Quantity;
                existingMedicine.Price = medicine.Price;
                existingMedicine.Brand = medicine.Brand;

                SaveMedicinesToFile(medicines);
            }
            return medicine;
        }

        public async Task<bool> DeleteMedicineAsync(int id)
        {
            lock (_lockObject)
            {
                var medicines = GetAllMedicinesAsync().Result;
                var medicine = medicines.FirstOrDefault(m => m.Id == id);
                if (medicine == null)
                {
                    return false;
                }

                medicines.Remove(medicine);
                SaveMedicinesToFile(medicines);
            }
            return true;
        }

        public async Task<List<Medicine>> SearchMedicinesAsync(string searchTerm)
        {
            var medicines = await GetAllMedicinesAsync();
            if (string.IsNullOrWhiteSpace(searchTerm))
            {
                return medicines;
            }

            var term = searchTerm.ToLower();
            return medicines.Where(m => m.FullName.ToLower().Contains(term) || m.Brand.ToLower().Contains(term)).ToList();
        }

        private void SaveMedicinesToFile(List<Medicine> medicines)
        {
            var jsonContent = JsonSerializer.Serialize(medicines, new JsonSerializerOptions { WriteIndented = true });
            File.WriteAllText(_dataFilePath, jsonContent);
        }
    }
}
