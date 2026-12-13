namespace ERP.API.Models
{
    public class Sale
    {
        public int Id { get; set; }
        public DateTime Date { get; set; } = DateTime.UtcNow;

        public int CustomerId { get; set; }
        public Customer Customer { get; set; } = null!;

        public decimal Total { get; set; }
        public bool IsCancelled { get; set; } = false;

        public ICollection<SaleDetail> Details { get; set; } = new List<SaleDetail>();
    }
}



