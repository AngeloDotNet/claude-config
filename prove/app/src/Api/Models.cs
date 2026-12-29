using System.Text.Json.Serialization;

namespace Api;

public enum OrderStatus
{
    New,
    Paid,
    Shipped
}

public record OrderResponse(
    long Id,
    string Customer,
    OrderStatus Status,
    DateTime CreatedAt,
    [property: JsonPropertyName("total_amount")] decimal TotalAmount);

public record PagedResponse<T>(IReadOnlyList<T> Items, int Page, int PageSize, int Total);

public record CreateOrderRequest(string Customer, decimal Amount);

public record UpdateOrderRequest(string Customer, decimal Amount, int Version);
