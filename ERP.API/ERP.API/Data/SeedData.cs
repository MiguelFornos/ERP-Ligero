
using ERP.API.Models;
using Microsoft.EntityFrameworkCore;

namespace ERP.API.Data
{
    public class SeedData
    {
        public static void Initialize(ERPDbContext context, bool isProduction)
        {
            context.Database.Migrate();

            // Crear roles
            if (!context.Roles.Any())
            {
                context.Roles.AddRange(
                    new Role { Name = "Admin", Description = "Administrador del sistema" },
                    new Role { Name = "Seller", Description = "Vendedor" },
                    new Role { Name = "Viewer", Description = "Solo lectura" }
                );

                context.SaveChanges();
            }

            // Configuración de producción
            if (isProduction)
            {
                var adminUsername = Environment.GetEnvironmentVariable("ADMIN_USERNAME");
                var adminEmail = Environment.GetEnvironmentVariable("ADMIN_EMAIL");
                var adminPassword = Environment.GetEnvironmentVariable("ADMIN_PASSWORD");

                // Si no hay variables configuradas, no crear usuarios.
                if (string.IsNullOrWhiteSpace(adminUsername) &&
                    string.IsNullOrWhiteSpace(adminEmail) &&
                    string.IsNullOrWhiteSpace(adminPassword))
                {
                    return;
                }

                // Comprobar que las tres variables estén configuradas.
                if (string.IsNullOrWhiteSpace(adminUsername) ||
                    string.IsNullOrWhiteSpace(adminEmail) ||
                    string.IsNullOrWhiteSpace(adminPassword))
                {
                    throw new InvalidOperationException(
                        "Faltan variables de entorno para crear el administrador inicial."
                    );
                }

                // Exigir una contraseña segura.
                if (adminPassword.Length < 12)
                {
                    throw new InvalidOperationException(
                        "La contraseña del administrador debe tener al menos 12 caracteres."
                    );
                }

                // Evitar duplicar el administrador.
                if (context.Users.Any(u => u.Username == adminUsername))
                {
                    return;
                }

                var adminRole = context.Roles.First(r => r.Name == "Admin");

                context.Users.Add(new User
                {
                    Username = adminUsername,
                    Email = adminEmail,
                    PasswordHash = BCrypt.Net.BCrypt.EnhancedHashPassword(adminPassword),
                    RoleId = adminRole.Id,
                    IsActive = true
                });

                context.SaveChanges();

                return;
            }

            // Usuarios de demostración: solamente en desarrollo.

            if (!context.Users.Any(u => u.Username == "admin"))
            {
                var adminRole = context.Roles.First(r => r.Name == "Admin");

                context.Users.Add(new User
                {
                    Username = "admin",
                    Email = "admin@erp.com",
                    PasswordHash = BCrypt.Net.BCrypt.EnhancedHashPassword("123"),
                    RoleId = adminRole.Id,
                    IsActive = true
                });
            }

            if (!context.Users.Any(u => u.Username == "seller"))
            {
                var sellerRole = context.Roles.First(r => r.Name == "Seller");

                context.Users.Add(new User
                {
                    Username = "seller",
                    Email = "seller@erp.com",
                    PasswordHash = BCrypt.Net.BCrypt.EnhancedHashPassword("1234"),
                    RoleId = sellerRole.Id,
                    IsActive = true
                });
            }

            if (!context.Users.Any(u => u.Username == "viewer"))
            {
                var viewerRole = context.Roles.First(r => r.Name == "Viewer");

                context.Users.Add(new User
                {
                    Username = "viewer",
                    Email = "viewer@erp.com",
                    PasswordHash = BCrypt.Net.BCrypt.EnhancedHashPassword("12345"),
                    RoleId = viewerRole.Id,
                    IsActive = true
                });
            }

            context.SaveChanges();
        }
    }
}

