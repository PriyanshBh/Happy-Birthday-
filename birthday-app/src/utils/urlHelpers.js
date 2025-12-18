export const getUrlParams = () => {
    const searchParams = new URLSearchParams(window.location.search);
    const name = searchParams.get('name');
    const age = searchParams.get('age');
    return {
        name: name ? decodeURIComponent(name) : null,
        age: age ? parseInt(age, 10) : null
    };
};

export const generateShareUrl = (name, age) => {
    const url = new URL(window.location.href);
    url.searchParams.set('name', encodeURIComponent(name));
    url.searchParams.set('age', age);
    return url.toString();
};
