using System.Net;
using System.Net.Http.Json;

namespace Web.Client;

public class OrdersClient(HttpClient http)
{
    public async Task<IReadOnlyList<Order>> ExportAsync(CancellationToken cancellationToken) =>
        await http.GetFromJsonAsync<List<Order>>("api/v1/orders/export", cancellationToken) ?? [];

    public async Task<OrderPage?> PageAsync(int page, CancellationToken cancellationToken) =>
        await http.GetFromJsonAsync<OrderPage>($"api/v1/orders?page={page}", cancellationToken);

    /// <summary>Crea un ordine e restituisce la chiave del messaggio di errore, oppure null.</summary>
    public async Task<string?> CreateAsync(string customer, decimal amount, CancellationToken cancellationToken)
    {
        using var response = await http.PostAsJsonAsync("api/v1/orders", new { customer, amount }, cancellationToken);
        return ErrorKey(response.StatusCode);
    }

    /// <summary>Aggiorna un ordine e restituisce la chiave del messaggio di errore, oppure null.</summary>
    public async Task<string?> UpdateAsync(Order order, int version, CancellationToken cancellationToken)
    {
        using var response = await http.PutAsJsonAsync(
            $"api/v1/orders/{order.Id}",
            new { order.Customer, amount = order.TotalAmount, version },
            cancellationToken);
        return ErrorKey(response.StatusCode);
    }

    private static string? ErrorKey(HttpStatusCode status) => status switch
    {
        HttpStatusCode.OK or HttpStatusCode.Created => null,
        HttpStatusCode.BadRequest => "ERROR_CUSTOMER_REQUIRED",
        HttpStatusCode.Unauthorized => "ERROR_UNAUTHORIZED",
        HttpStatusCode.Forbidden => "ERROR_FORBIDDEN",
        HttpStatusCode.NotFound => "ERROR_ORDER_NOT_FOUND",
        HttpStatusCode.PreconditionFailed => "ERROR_ORDER_STALE",
        _ => "ERROR_GENERIC"
    };
}
