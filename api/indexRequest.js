import { getServerUrl } from '../utils/function.js';
import { requestJson } from '../utils/request.js';

export const getPosts = (offset, limit) => {

    const token = localStorage.getItem("access_token");

    if(token==null){
        location.href = '/html/login.html';
    }

    const result = requestJson(
        `${getServerUrl()}/post?offset=${offset}&limit=${limit}`,
        {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Authorization': `Bearer ${token}` 
            }
        },

    );
    return result;
};

export const searchPosts = (keyword, offset = 0, limit = 5, sort = 'recent') => {
    const query = new URLSearchParams({
        keyword,
        offset,
        limit,
        sort,
    });
    const result = requestJson(
        `${getServerUrl()}/v1/posts/search?${query.toString()}`,
        {
            credentials: 'include',
        },
    );
    return result;
};
