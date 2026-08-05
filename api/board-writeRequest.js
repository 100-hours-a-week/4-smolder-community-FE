import { getServerUrl } from '../utils/function.js';
import { requestJson } from '../utils/request.js';

export const createPost = boardData => {
    const token = localStorage.getItem("access_token");

    if(token==null){
        location.href = '/html/login.html';
    }


    const result = requestJson(`${getServerUrl()}/post`, {
        method: 'POST',
        body: JSON.stringify(boardData),
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
        },
        credentials: 'include',
    });
    return result;
};

export const updatePost = (postId, boardData) => {
    const result = requestJson(`${getServerUrl()}/v1/posts/${postId}`, {
        method: 'PATCH',
        body: JSON.stringify(boardData),
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
    });

    return result;
};

export const fileUpload = formData => {
    const result = requestJson(getServerUrl() + '/v1/posts/upload/attach-file', {
        method: 'POST',
        body: formData,
    });

    return result;
};

export const getBoardItem = postId => {
    const result = requestJson(getServerUrl() + `/v1/posts/${postId}`, {
        method: 'GET',
        credentials: 'include',
    });

    return result;
};
