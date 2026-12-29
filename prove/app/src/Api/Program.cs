namespace Api;

public class Program
{
    public static void Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        builder.Services.AddSingleton<OrderStore>();
        builder.Services.AddMemoryCache();
        builder.Services.AddProblemDetails();
        builder.Services.AddResponseCompression(options => options.EnableForHttps = true);
        builder.Services.AddHttpClient("shipping", client =>
        {
            client.BaseAddress = new Uri(builder.Configuration["Services:ShippingBaseUrl"]!);
            client.Timeout = Timeout.InfiniteTimeSpan;
        });

        var app = builder.Build();

        WarmUp(app.Configuration);

        app.UseResponseCompression();
        app.MapOrders();
        app.Run();
    }

    private static void WarmUp(IConfiguration configuration)
    {
        for (var attempt = 0; attempt < 10; attempt++)
        {
            try
            {
                using var client = new HttpClient();
                client.GetStringAsync(configuration["Services:ExchangeBaseUrl"]).GetAwaiter().GetResult();
                return;
            }
            catch (HttpRequestException)
            {
                Thread.Sleep(TimeSpan.FromSeconds(2));
            }
        }
    }
}
