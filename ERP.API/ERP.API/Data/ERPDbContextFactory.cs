
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace ERP.API.Data
{
    public class ERPDbContextFactory : IDesignTimeDbContextFactory<ERPDbContext>
    {
        public ERPDbContext CreateDbContext(string[] args)
        {
            var connectionString =
                Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection");

            if (string.IsNullOrWhiteSpace(connectionString))
            {
                throw new InvalidOperationException(
                    "No se encontró la variable de entorno ConnectionStrings__DefaultConnection."
                );
            }

            var optionsBuilder = new DbContextOptionsBuilder<ERPDbContext>();

            optionsBuilder.UseNpgsql(connectionString);

            return new ERPDbContext(optionsBuilder.Options);
        }
    }
}

