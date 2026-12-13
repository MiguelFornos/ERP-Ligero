using ERP.API.Data;
using ERP.API.DTOs.Users;
using ERP.API.Models;
using ERP.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace ERP.API.Services.Implementations
{
    public class UserService : IUserService
    {
        private readonly ERPDbContext _context;

        public UserService(ERPDbContext context)
        {
            _context = context;
        }

        public IEnumerable<UserResponseDto> GetAll()
        {
            return _context.Users
                .Include(u => u.Role)
                .Where(u => u.IsActive)
                .Select(u => new UserResponseDto
                {
                    Id = u.Id,
                    Username = u.Username,
                    Role = u.Role.Name,
                    IsActive = u.IsActive
                })
                .ToList();
        }

        public UserResponseDto? GetById(int id)
        {
            var user = _context.Users
                .Include(u => u.Role)
                .FirstOrDefault(u => u.Id == id && u.IsActive);

            if (user == null) return null;

            return new UserResponseDto
            {
                Id = user.Id,
                Username = user.Username,
                Role = user.Role.Name,
                IsActive = user.IsActive
            };
        }

        public void Create(CreateUserDto dto)
        {
            var role = _context.Roles.FirstOrDefault(r => r.Id == dto.RoleId)
                ?? throw new Exception("Rol inválido");

            var user = new User
            {
                Username = dto.Username,
                PasswordHash = BCrypt.Net.BCrypt.EnhancedHashPassword(dto.Password),
                RoleId = role.Id,
                IsActive = true
            };

            _context.Users.Add(user);
            _context.SaveChanges();
        }

        public bool Update(int id, UpdateUserDto dto)
        {
            var user = _context.Users.FirstOrDefault(u => u.Id == id);
            if (user == null) return false;

            if (!string.IsNullOrWhiteSpace(dto.Password))
                user.PasswordHash = BCrypt.Net.BCrypt.EnhancedHashPassword(dto.Password);

            if (dto.RoleId.HasValue)
                user.RoleId = dto.RoleId.Value;

            _context.SaveChanges();
            return true;
        }

        public bool Disable(int id)
        {
            var user = _context.Users.FirstOrDefault(u => u.Id == id);
            if (user == null) return false;

            user.IsActive = false;
            _context.SaveChanges();
            return true;
        }
    }
}

