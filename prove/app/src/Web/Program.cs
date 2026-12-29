using Web.Client;
using Web.Components;
using Web.Services;

namespace Web;

public class Program
{
    public static void Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        builder.Services.AddLocalization(options => options.ResourcesPath = "Resources");
        builder.Services.AddRazorComponents().AddInteractiveServerComponents(options =>
        {
            options.DisconnectedCircuitMaxRetained = 10_000;
            options.DisconnectedCircuitRetentionPeriod = TimeSpan.FromHours(8);
        });
        builder.Services.AddSingleton<SearchHistory>();
        builder.Services.AddSingleton<PriceFeed>();
        builder.Services.AddHttpClient<OrdersClient>(client =>
            client.BaseAddress = new Uri(builder.Configuration["Api:BaseUrl"]!));

        var app = builder.Build();

        app.UseAntiforgery();
        app.MapStaticAssets();
        app.MapRazorComponents<App>().AddInteractiveServerRenderMode();
        app.Run();
    }
}
