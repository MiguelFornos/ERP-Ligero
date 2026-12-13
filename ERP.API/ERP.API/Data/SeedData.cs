
using ERP.API.Models;
using Microsoft.EntityFrameworkCore;

namespace ERP.API.Data
{
    public class SeedData
    {
        public static void Initialize(ERPDbContext context)
        {
            context.Database.Migrate();

            // Roles
            if (!context.Roles.Any())
            {
                context.Roles.AddRange(
                    new Role { Name = "Admin", Description = "Administrador del sistema" },
                    new Role { Name = "Seller", Description = "Vendedor" },
                    new Role { Name = "Viewer", Description = "Solo lectura" }
                );

                context.SaveChanges();
            }

            // Usuario Admin
            if (!context.Users.Any(u => u.Username == "admin"))
            {
                var adminRole = context.Roles.First(r => r.Name == "Admin");

                var adminUser = new User
                {
                    Username = "admin",
                    Email = "admin@erp.com",
                    PasswordHash = BCrypt.Net.BCrypt.EnhancedHashPassword("123"),
                    RoleId = adminRole.Id,
                    IsActive = true
                };

                context.Users.Add(adminUser);
            }

            // Usuario Seller
            if (!context.Users.Any(u => u.Username == "vendedor"))
            {
                var sellerRole = context.Roles.First(r => r.Name == "Seller");

                var sellerUser = new User
                {
                    Username = "seller",
                    Email = "seller@erp.com",
                    PasswordHash = BCrypt.Net.BCrypt.EnhancedHashPassword("1234"),
                    RoleId = sellerRole.Id,
                    IsActive = true
                };

                context.Users.Add(sellerUser);
            }

            // Usuario Viewer
            if (!context.Users.Any(u => u.Username == "consulta"))
            {
                var viewerRole = context.Roles.First(r => r.Name == "Viewer");

                var viewerUser = new User
                {
                    Username = "viewer",
                    Email = "viewer@erp.com",
                    PasswordHash = BCrypt.Net.BCrypt.EnhancedHashPassword("12345"),
                    RoleId = viewerRole.Id,
                    IsActive = true
                };

                context.Users.Add(viewerUser);
            }

            context.SaveChanges();
        }
    }
}

