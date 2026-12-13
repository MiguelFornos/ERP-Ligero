using ERP.API.Data;
using ERP.API.DTOs;
using ERP.API.Models;
using ERP.API.Services.Interfaces;


namespace ERP.API.Services.Implementations
{
    public class ProductService : IProductService
    {
        private readonly ERPDbContext _context;

        public ProductService(ERPDbContext context)
        {
            _context = context;
        }

        public IEnumerable<ProductDto> GetAll()
        {
            return _context.Products
                .Select(p => new ProductDto
                {
                    Id = p.Id,
                    Name = p.Name,
                    Description = p.Description,
                    Price = p.Price,
                    Stock = p.Stock,
                    IsActive = p.IsActive
                })
                .ToList();
        }

        public ProductDto? GetById(int id)
        {
            var product = _context.Products.Find(id);
            if (product == null) return null;

            return new ProductDto
            {
                Id = product.Id,
                Name = product.Name,
                Description = product.Description,
                Price = product.Price,
                Stock = product.Stock,
                IsActive = product.IsActive
            };
        }

        public bool ExistsByName(string name, int? excludeId = null)
        {
            var normalizedName = name.Trim().ToLower();

            var query = _context.Products.AsQueryable();

            if (excludeId.HasValue)
            {
                query = query.Where(p => p.Id != excludeId.Value);
            }

            return query.Any(p => p.Name.Trim().ToLower() == normalizedName);
        }

        public ProductDto Create(ProductCreateDto dto)
        {
            if (ExistsByName(dto.Name))
            {
                throw new InvalidOperationException(
                    "Ya existe un producto con ese nombre."
                );
            }

            var product = new Product
            {
                Name = dto.Name.Trim(),
                Description = dto.Description,
                Price = dto.Price,
                Stock = dto.Stock
            };

            _context.Products.Add(product);
            _context.SaveChanges();

            return new ProductDto
            {
                Id = product.Id,
                Name = product.Name,
                Description = product.Description,
                Price = product.Price,
                Stock = product.Stock,
                IsActive = product.IsActive
            };
        }

        public bool Update(int id, ProductCreateDto dto)
        {
            var product = _context.Products.Find(id);

            if (product == null)
            {
                return false;
            }

            if (ExistsByName(dto.Name, id))
            {
                throw new InvalidOperationException(
                    "Ya existe un producto con ese nombre."
                );
            }

            product.Name = dto.Name.Trim();
            product.Description = dto.Description;
            product.Price = dto.Price;
            product.Stock = dto.Stock;

            _context.SaveChanges();

            return true;
        }

        public bool Disable(int id)
        {
            var product = _context.Products.Find(id);
            if (product == null) return false;

            product.IsActive = false;
            _context.SaveChanges();
            return true;
        }

        public bool Reactivate(int id)
        {
            var product = _context.Products.Find(id);
            if (product == null) return false;

            product.IsActive = true;
            _context.SaveChanges();
            return true;
        }

    }
}
