using ERP.API.Data;
using ERP.API.DTOs;
using ERP.API.Models;
using ERP.API.Services.Interfaces;

namespace ERP.API.Services.Implementations
{
    public class CustomerService : ICustomerService
    {
        private readonly ERPDbContext _context;

        public CustomerService(ERPDbContext context)
        {
            _context = context;
        }

        public IEnumerable<CustomerDto> GetAll()
        {
            return _context.Customers
                .Select(c => new CustomerDto
                {
                    Id = c.Id,
                    FullName = c.FullName,
                    Email = c.Email,
                    Phone = c.Phone,
                    IsActive = c.IsActive
                })
                .ToList();
        }

        public CustomerDto? GetById(int id)
        {
            var customer = _context.Customers.Find(id);
            if (customer == null) return null;

            return new CustomerDto
            {
                Id = customer.Id,
                FullName = customer.FullName,
                Email = customer.Email,
                Phone = customer.Phone,
                IsActive = customer.IsActive
            };
        }

        public CustomerDto Create(CustomerCreateDto dto)
        {
            var customer = new Customer
            {
                FullName = dto.FullName.Trim(),
                Email = dto.Email?.Trim(),
                Phone = dto.Phone?.Trim()
            };

            _context.Customers.Add(customer);
            _context.SaveChanges();

            return new CustomerDto
            {
                Id = customer.Id,
                FullName = customer.FullName,
                Email = customer.Email,
                Phone = customer.Phone,
                IsActive = customer.IsActive
            };
        }

        public bool Update(int id, CustomerCreateDto dto)
        {
            var customer = _context.Customers.Find(id);
            if (customer == null) return false;

            customer.FullName = dto.FullName.Trim();
            customer.Email = dto.Email?.Trim();
            customer.Phone = dto.Phone?.Trim();

            _context.SaveChanges();
            return true;
        }

        public bool Disable(int id)
        {
            var customer = _context.Customers.Find(id);
            if (customer == null) return false;

            customer.IsActive = false;
            _context.SaveChanges();
            return true;
        }

        public bool Reactivate(int id)
        {
            var customer = _context.Customers.Find(id);
            if (customer == null) return false;

            customer.IsActive = true;
            _context.SaveChanges();
            return true;
        }


    }
}
