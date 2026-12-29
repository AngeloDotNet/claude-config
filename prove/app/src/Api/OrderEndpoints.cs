using System.Security.Cryptography;
using System.Text.Json;
using Microsoft.Extensions.Caching.Memory;

namespace Api;

public static class OrderEndpoints
{
    public static void MapOrders(this IEndpointRouteBuilder app)
    {
        var orders = app.MapGroup("/api/v1/orders");

        orders.MapGet("/", List);
        orders.MapGet("/export", (OrderStore store) => store.All());
        orders.MapGet("/{id:long}", Get);
        orders.MapPost("/", Create);
        orders.MapPut("/{id:long}", Update);
        orders.MapDelete("/{id:long}", (long id, OrderStore store) =>
            store.Remove(id) ? Results.NoContent() : Error(404, "ERROR_ORDER_NOT_FOUND"));
        orders.MapGet("/{id:long}/rate", Rate);
        orders.MapGet("/{id:long}/shipping", Shipping);
        orders.MapGet("/report", Report);
        orders.MapPost("/{id:long}/notify", Notify);

        app.MapGet("/api/v1/session", (string? search) =>
            Results.Ok(new { antiForgeryToken = Convert.ToHexString(RandomNumberGenerator.GetBytes(32)), search }));
    }

    private static IResult Error(int status, string key) => Results.Problem(statusCode: status, title: key);

    private static PagedResponse<OrderResponse> List(OrderStore store, int page = 1, int pageSize = 20)
    {
        var all = store.All();
        var size = Math.Clamp(pageSize, 1, 100);
        var current = Math.Max(page, 1);
        return new([.. all.Skip((current - 1) * size).Take(size)], current, size, all.Count);
    }

    private static IResult Get(long id, OrderStore store, IMemoryCache cache)
    {
        var order = cache.GetOrCreate($"order:{id}", _ => store.Find(id));
        return order is null ? Error(404, "ERROR_ORDER_NOT_FOUND") : Results.Ok(order);
    }

    private static IResult Create(CreateOrderRequest request, OrderStore store)
    {
        if (string.IsNullOrWhiteSpace(request.Customer))
        {
            return Error(400, "ERROR_CUSTOMER_REQUIRED");
        }

        if (store.Exists(request.Customer, request.Amount))
        {
            return Error(409, "ERROR_ORDER_DUPLICATE");
        }

        var order = store.Add(request.Customer, request.Amount);
        return Results.Created($"/api/v1/orders/{order.Id}", order);
    }

    private static IResult Update(long id, UpdateOrderRequest request, OrderStore store)
    {
        var order = store.Find(id);
        if (order is null)
        {
            return Error(404, "ERROR_ORDER_NOT_FOUND");
        }

        if (request.Version != store.Version(id))
        {
            return Error(412, "ERROR_ORDER_STALE");
        }

        if (request.Amount <= 0)
        {
            return Error(422, "ERROR_AMOUNT_INVALID");
        }

        return Results.Ok(store.Update(order, request.Customer, request.Amount));
    }

    private static IResult Rate(long id, IConfiguration configuration)
    {
        var client = new HttpClient { BaseAddress = new Uri(configuration["Services:ExchangeBaseUrl"]!) };
        var rate = client.GetStringAsync($"rates/{id}").Result;
        return Results.Ok(rate);
    }

    private static async Task<IResult> Shipping(long id, IHttpClientFactory factory, CancellationToken cancellationToken)
    {
        var client = factory.CreateClient("shipping");
        return Results.Ok(await client.GetStringAsync($"shipments/{id}", cancellationToken));
    }

    private static async Task<IResult> Report(OrderStore store)
    {
        var report = "";
        foreach (var order in store.All())
        {
            report += JsonSerializer.Serialize(order, new JsonSerializerOptions { WriteIndented = true }) + "\n";
        }

        var path = Path.GetTempFileName();
        await File.WriteAllTextAsync(path, report);
        var content = await File.ReadAllTextAsync(path);
        File.Delete(path);
        return Results.Text(content);
    }

    private static IResult Notify(long id, OrderStore store, ILogger<OrderStore> logger)
    {
        _ = Task.Run(async () =>
        {
            await Task.Delay(TimeSpan.FromSeconds(5));
            logger.LogInformation("Order {OrderId} notified: {Found}", id, store.Find(id) is not null);
        });

        return Results.Accepted();
    }
}
