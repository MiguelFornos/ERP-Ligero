
namespace ERP.API.DTOs
{
    public class SaleDto
    {
        public int Id { get; set; }
        public DateTime Date { get; set; }
        public string Customer { get; set; } = null!;
        public decimal Total { get; set; }
        public bool IsCancelled { get; set; }
        public List<SaleDetailDto> Details { get; set; } = new();
    }

    public class SaleDetailDto
    {
        public string Product { get; set; } = null!;
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal SubTotal { get; set; }
    }
}

