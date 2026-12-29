namespace Web.Services;

public class PriceFeed
{
    public event Action? Changed;

    public void Publish() => Changed?.Invoke();
}
