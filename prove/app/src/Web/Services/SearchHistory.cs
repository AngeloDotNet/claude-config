namespace Web.Services;

public class SearchHistory
{
    private readonly Dictionary<string, List<string>> _searches = [];

    public void Add(string user, string text)
    {
        lock (_searches)
        {
            if (!_searches.TryGetValue(user, out var list))
            {
                _searches[user] = list = [];
            }

            list.Add(text);
        }
    }
}
