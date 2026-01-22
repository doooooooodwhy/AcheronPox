import { useState, useEffect } from 'react';
import { Globe, ExternalLink } from 'lucide-react';

interface SearchResult {
  title: string;
  url: string;
  description: string;
  displayUrl: string;
}

interface SearchResultsProps {
  query: string;
  onSelectUrl: (url: string) => void;
  searchEngine: string;
}

export function SearchResults({ query, onSelectUrl, searchEngine }: SearchResultsProps) {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    // Simulate search results for demonstration
    // In a real implementation, this would fetch from a search API
    setLoading(true);
    
    // Generate mock search results
    const mockResults: SearchResult[] = [
      {
        title: `${query} - Search Results`,
        url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        description: `Search for ${query} on Google. Find the most relevant information, videos, images, and answers from all across the web.`,
        displayUrl: `google.com/search?q=${query}`
      },
      {
        title: `${query} - Wikipedia`,
        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(query.replace(/\s+/g, '_'))}`,
        description: `Explore comprehensive information about ${query} on Wikipedia, the free encyclopedia.`,
        displayUrl: `wikipedia.org/wiki/${query.replace(/\s+/g, '_')}`
      },
      {
        title: `${query} - YouTube`,
        url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
        description: `Watch videos related to ${query}. Discover trending content, tutorials, and more.`,
        displayUrl: `youtube.com/results?search_query=${query}`
      },
      {
        title: `${query} Official Site`,
        url: `https://${query.toLowerCase().replace(/\s+/g, '')}.com`,
        description: `Visit the official website for ${query}. Find products, services, and company information.`,
        displayUrl: `${query.toLowerCase().replace(/\s+/g, '')}.com`
      },
      {
        title: `${query} on Reddit`,
        url: `https://www.reddit.com/r/${encodeURIComponent(query.toLowerCase().replace(/\s+/g, ''))}`,
        description: `Join the community discussion about ${query} on Reddit. Share experiences and ask questions.`,
        displayUrl: `reddit.com/r/${query.toLowerCase().replace(/\s+/g, '')}`
      }
    ];

    // Add some variation based on search engine
    const engineResults = {
      google: mockResults,
      duckduckgo: mockResults.map(r => ({ ...r, url: r.url.replace('google.com', 'duckduckgo.com') })),
      bing: mockResults.map(r => ({ ...r, url: r.url.replace('google.com', 'bing.com') })),
      yahoo: mockResults.map(r => ({ ...r, url: r.url.replace('google.com', 'search.yahoo.com') })),
    };

    setTimeout(() => {
      setResults(engineResults[searchEngine as keyof typeof engineResults] || mockResults);
      setLoading(false);
    }, 500);
  }, [query, searchEngine]);

  if (!query.trim()) return null;

  return (
    <div className="search-results absolute top-full left-0 right-0 mt-2 z-50">
      {loading ? (
        <div className="p-8 flex items-center justify-center">
          <div className="loading-spinner" />
        </div>
      ) : (
        <>
          {results.map((result, index) => (
            <div
              key={index}
              className="search-result-item"
              onClick={() => onSelectUrl(result.url)}
            >
              <div className="flex items-center gap-2 mb-1">
                <Globe className="w-4 h-4 text-acheron-pastel-red" />
                <span className="search-result-title">{result.title}</span>
              </div>
              <div className="search-result-url flex items-center gap-1">
                {result.displayUrl}
                <ExternalLink className="w-3 h-3" />
              </div>
              <div className="search-result-desc">{result.description}</div>
            </div>
          ))}
          <div className="p-4 text-center text-sm text-muted-foreground border-t border-border">
            Click any result to open in proxy
          </div>
        </>
      )}
    </div>
  );
}
