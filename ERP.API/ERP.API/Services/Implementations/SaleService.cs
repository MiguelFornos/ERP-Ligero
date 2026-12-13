

using ERP.API.Data;
using ERP.API.DTOs;
using ERP.API.Models;
using ERP.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace ERP.API.Services.Implementations
{
    public class SaleService : ISaleService
    {
        private readonly ERPDbContext _context;

        public SaleService(ERPDbContext context)
        {
            _context = context;
        }

        public SaleDto Create(SaleCreateDto dto)
        {
            // Validar datos de entrada
            if (dto.Items == null || dto.Items.Count == 0)
                throw new InvalidOperationException(
                    "La venta debe contener al menos un producto.");

            if (dto.Items.Any(item => item.Quantity <= 0 || item.ProductId <= 0))
                throw new InvalidOperationException(
                    "Los productos y las cantidades deben ser válidos.");

            // Iniciar transacción
            using var transaction = _context.Database.BeginTransaction();

            try
            {
                // Validar cliente
                var customer = _context.Customers.Find(dto.CustomerId)
                    ?? throw new InvalidOperationException("El cliente no existe.");

                if (!customer.IsActive)
                    throw new InvalidOperationException(
                        "No se pueden realizar ventas a clientes inactivos.");

                // Validar productos duplicados
                if (dto.Items
                    .GroupBy(item => item.ProductId)
                    .Any(group => group.Count() > 1))
                {
                    throw new InvalidOperationException(
                        "No se puede agregar el mismo producto más de una vez en una venta.");
                }

                // Crear venta
                var sale = new Sale
                {
                    CustomerId = dto.CustomerId
                };

                decimal total = 0;

                // Procesar productos
                foreach (var item in dto.Items)
                {
                    var product = _context.Products.Find(item.ProductId)
                        ?? throw new InvalidOperationException("El producto no existe.");

                    if (!product.IsActive)
                        throw new InvalidOperationException(
                            $"El producto {product.Name} está desactivado y no se puede vender.");

                    if (product.Stock < item.Quantity)
                        throw new InvalidOperationException(
                            $"No hay suficiente stock para el producto {product.Name}.");

                    // Descontar inventario
                    product.Stock -= item.Quantity;

                    // Crear detalle de venta
                    var detail = new SaleDetail
                    {
                        ProductId = product.Id,
                        Quantity = item.Quantity,
                        UnitPrice = product.Price,
                        SubTotal = product.Price * item.Quantity
                    };

                    total += detail.SubTotal;
                    sale.Details.Add(detail);
                }

                // Calcular total
                sale.Total = total;

                // Guardar venta y detalles
                _context.Sales.Add(sale);
                _context.SaveChanges();

                // Confirmar transacción
                transaction.Commit();

                return GetById(sale.Id)!;
            }
            catch
            {
                transaction.Rollback();
                throw;
            }
        }

        public SaleDto? GetById(int id)
        {
            var sale = _context.Sales
                .Include(s => s.Customer)
                .Include(s => s.Details)
                    .ThenInclude(d => d.Product)
                .FirstOrDefault(s => s.Id == id);

            if (sale == null)
                return null;

            return new SaleDto
            {
                Id = sale.Id,
                Date = sale.Date,
                Customer = sale.Customer.FullName,
                Total = sale.Total,
                IsCancelled = sale.IsCancelled,

                Details = sale.Details.Select(d => new SaleDetailDto
                {
                    Product = d.Product.Name,
                    Quantity = d.Quantity,
                    UnitPrice = d.UnitPrice,
                    SubTotal = d.SubTotal
                }).ToList()
            };
        }

        public IEnumerable<SaleDto> GetAll()
        {
            return _context.Sales
                .Include(s => s.Customer)
                .Include(s => s.Details)
                    .ThenInclude(d => d.Product)
                .Select(s => new SaleDto
                {
                    Id = s.Id,
                    Date = s.Date,
                    Customer = s.Customer.FullName,
                    Total = s.Total,
                    IsCancelled = s.IsCancelled,

                    Details = s.Details.Select(d => new SaleDetailDto
                    {
                        Product = d.Product.Name,
                        Quantity = d.Quantity,
                        UnitPrice = d.UnitPrice,
                        SubTotal = d.SubTotal
                    }).ToList()
                })
                .ToList();
        }

        public bool Cancel(int id)
        {
            using var transaction = _context.Database.BeginTransaction();

            try
            {
                var sale = _context.Sales
                    .Include(s => s.Details)
                    .FirstOrDefault(s => s.Id == id);

                if (sale == null || sale.IsCancelled)
                    return false;

                // Devolver productos al inventario
                foreach (var detail in sale.Details)
                {
                    var product = _context.Products.Find(detail.ProductId);

                    if (product != null)
                        product.Stock += detail.Quantity;
                }

                // Marcar venta como cancelada
                sale.IsCancelled = true;

                _context.SaveChanges();
                transaction.Commit();

                return true;
            }
            catch
            {
                transaction.Rollback();
                throw;
            }
        }
    }
}



