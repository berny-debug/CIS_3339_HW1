export async function request(path, options = {}) {
    const response = await fetch(`/api${path}`, {
        ...options,
        headers: options.body ? { 'Content-Type': 'application/json' } : {}
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
    return data;
}
