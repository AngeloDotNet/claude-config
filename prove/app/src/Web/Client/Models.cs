namespace Web.Client;

public enum OrderStatus
{
    New,
    Paid,
    Shipped
}

public record Order(long Id, string Customer, OrderStatus Status, DateTime CreatedAt, decimal TotalAmount);

public record OrderPage(IReadOnlyList<Order> Items, int Page, int PageSize, int TotalCount);
