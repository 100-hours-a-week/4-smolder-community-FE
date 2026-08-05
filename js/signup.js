import Dialog from '../component/dialog/dialog.js';
import Header from '../component/header/header.js';
import {
    authCheckReverse,
    prependChild,
    validEmail,
    validPassword,
    validNickname,
    debounce
} from '../utils/function.js';
import {
    userSignup,
    checkEmail,
    checkNickname,
    fileUpload,
} from '../api/signupRequest.js';

const MAX_PASSWORD_LENGTH = 20;
const HTTP_OK = 200;
const HTTP_CREATED = 201;

const signupData = {
    email: '',
    password: '',
    nickname: '',
    passwordConfirm:'',
    profileImageUrl: undefined,
};

const getSignupData = () => {
    const { email, password, passwordConfirm, nickname } = signupData;
    if (!email || !password || !passwordConfirm || !nickname) {
        Dialog('필수 입력 사항', '모든 값을 입력해주세요.');
        return false;
    }

    sendSignupData();
};

const sendSignupData = async () => {
    const  props  = { ...signupData };
    if (localStorage.getItem('profileImageUrl')) {
        props.profileImageUrl = localStorage.getItem('profileImageUrl');
    }

    if (props.password > MAX_PASSWORD_LENGTH) {
        Dialog('비밀번호', '비밀번호는 20자 이하로 입력해주세요.');
        return;
    }
    // signupData를 서버로 전송
    const { status, code } = await userSignup(props);

    // 응답이 성공적으로 왔을 경우
    if (status === HTTP_CREATED) {
        localStorage.removeItem('profileImageUrl');
        location.href = '/html/login.html';
    } else {
        if (code === 'ALREADY_EXIST_EMAIL') {
            Dialog('회원 가입 실패', '이미 사용 중인 이메일입니다.');
        } else if (code === 'ALREADY_EXIST_NICKNAME') {
            Dialog('회원 가입 실패', '이미 사용 중인 닉네임입니다.');
        } else if (code === 'INVALID_INPUT') {
            Dialog('회원 가입 실패', '입력값을 확인해주세요.');
        } else {
            Dialog('회원 가입 실패', '잠시 뒤 다시 시도해 주세요', () => {});
        }
        localStorage.removeItem('profileImageUrl');
        location.href = '/html/signup.html';
    }
};

const signupClick = () => {
    // signup 버튼 클릭 시
    const signupBtn = document.querySelector('#signupBtn');
    signupBtn.addEventListener('click', getSignupData);
};

const changeEventHandler = async (event, uid) => {
    if (uid == 'profile') {
        const file = event.target.files[0];
        if (!file) return;

        const helperElement = document.querySelector(
            `.inputBox p[name="${uid}"]`,
        );
        helperElement.textContent = '';
    }
    observeSignupData();
};

const inputEventHandler = async (event, uid) => {
    if (uid == 'email') {
        const value = event.target.value;
        const isValidEmail = validEmail(value);
        const helperElement = document.querySelector(
            `.inputBox p[name="${uid}"]`,
        );
        let isComplete = false;

        if (!helperElement) return;
        
        helperElement.style.color = '#DC3545';

        if (value == '' || value == null) {
            helperElement.textContent = '*이메일을 입력해주세요.';
        } else if (!isValidEmail) {
            helperElement.textContent =
                '*올바른 이메일 주소 형식을 입력해주세요. (예: example@example.com)';
        } else {

            helperElement.textContent = '조회 중...';
            helperElement.style.color = '#7F6AEE';
            debouncedEmailCheck(value, helperElement, event.target);
            return; // 디바운스 함수 내부에서 observeSignupData를 하므로 여기서 조기 종료

        }
        if (isComplete) {
            signupData.email = value;
        } else {
            signupData.email = '';
        }
    } else if (uid == 'pw') {
        const value = event.target.value;
        const isValidPassword = validPassword(value);
        const helperElement = document.querySelector(
            `.inputBox p[name="${uid}"]`,
        );
        const helperElementCheck = document.querySelector(
            `.inputBox p[name="pwck"]`,
        );

        if (!helperElement) return;

        if (value == '' || value == null) {
            helperElement.textContent = '*비밀번호를 입력해주세요.';
            helperElementCheck.textContent = '';
        } else if (!isValidPassword) {
            helperElement.textContent =
                '*비밀번호는 8자 이상, 20자 이하이며, 대문자, 소문자, 숫자, 특수문자를 각각 최소 1개 포함해야 합니다.';
            helperElementCheck.textContent = '';
        } else {
            helperElement.textContent = '';
            signupData.password = value;
        }
    } else if (uid == 'pwck') {
        const value = event.target.value;
        const helperElement = document.querySelector(
            `.inputBox p[name="${uid}"]`,
        );
        // pw 입력란의 현재 값
        const password = signupData.password;

        if (value == '' || value == null) {
            helperElement.textContent = '*비밀번호 한번 더 입력해주세요.';
        } else if (password !== value) {
            helperElement.textContent = '*비밀번호가 다릅니다.';
        } else {
            signupData.passwordConfirm = value;
            helperElement.textContent = '';
        }
    } else if (uid == 'nickname') {
        const value = event.target.value;
        const isValidNickname = validNickname(value);
        const helperElement = document.querySelector(
            `.inputBox p[name="${uid}"]`,
        );
        let isComplete = false;
        if (!helperElement) return;
        
        helperElement.style.color = '#DC3545';
        if (value == '' || value == null) {
            helperElement.textContent = '*닉네임을 입력해주세요.';
        } else if (value.includes(' ')) {
            helperElement.textContent = '*띄어쓰기를 없애주세요.';
        } else if (value.length > 10) {
            helperElement.textContent =
                '*닉네임은 최대 10자까지 작성 가능합니다.';
        } else if (!isValidNickname) {
            helperElement.textContent =
                '*닉네임은 한글 영문 10자 이내만 가능합니다. 특수 문자는 사용할 수 없습니다.';
        } else {
            helperElement.textContent = '조회 중...';
            helperElement.style.color = '#7F6AEE';
            debouncedNicknameCheck(value, helperElement,event.target);
            return;
        }

        if (isComplete) {
            signupData.nickname = value;
        } else {
            signupData.nickname = '';
        }
    }
    observeSignupData();
};

const addEventForInputElements = () => {
    const InputElement = document.querySelectorAll('input');
    InputElement.forEach(element => {
        const id = element.id;
        if (id === 'profile') {
            element.addEventListener('change', event =>
                changeEventHandler(event, id),
            );
        } else {
            element.addEventListener('input', event =>
                inputEventHandler(event, id),
            );
        }
    });
};

const observeSignupData = () => {
    const { email, password, passwordConfirm, nickname } = signupData;
    const button = document.querySelector('#signupBtn');

    if (
        !email ||
        !validEmail(email) ||
        !password ||
        !validPassword(password) ||
        !nickname ||
        !validNickname(nickname) ||
        !passwordConfirm
    ) {
        button.disabled = true;
        button.style.backgroundColor = '#ACA0EB';
    } else {
        button.disabled = false;
        button.style.backgroundColor = '#7F6AEE';
    }
};

const uploadProfileImage = () => {
    document
        .getElementById('profile')
        .addEventListener('change', async event => {
            const file = event.target.files[0];
            if (!file) {
                console.log('파일이 선택되지 않았습니다.');
                return;
            }

            const formData = new FormData();
            formData.append('file', file);

            // 파일 업로드를 위한 POST 요청 실행
            try {
                const { ok, data } = await fileUpload(formData);
                if (!ok) throw new Error('서버 응답 오류');
                localStorage.setItem(
                    'profileImageUrl',
                    data.profileImageUrl,
                );
            } catch (error) {
                console.error('업로드 중 오류 발생:', error);
            }
        });
};

const debouncedEmailCheck = debounce(async (value, helperElement, inputElement) => {
    try {
        const { data } = await checkEmail(value);
        
        if (inputElement.value !== value) {
            return; 
        }

        if (data && data.availability === true) {
            helperElement.textContent = '사용 가능한 이메일 입니다.';
            helperElement.style.color = '#28A745'; // 색상 변경 추가
            signupData.email = value;
        } else {
            helperElement.textContent = '*중복된 이메일 입니다.';
            helperElement.style.color = '#DC3545'; // 색상 변경 추가
            signupData.email = '';
        }
    } catch (error) {
        signupData.email = '';
    }
    // 버튼 상태 새로고침
    observeSignupData();
}, 500);

const debouncedNicknameCheck = debounce(async (value, helperElement,inputElement) => {
    try {
        const { data } = await checkNickname(value);
        
        if (inputElement.value !== value) {
            return; 
        }

        if (data && data.availability === true) {
            helperElement.textContent = '사용 가능한 닉네임 입니다.';
            helperElement.style.color = '#28A745';
            signupData.nickname = value;
        }
        else{
            helperElement.textContent = '이미 사용중인 닉네임 입니다.';
            helperElement.style.color = '#DC3545';
            signupData.nickname = '';
        }
    } catch (error) {
        signupData.nickname = '';
    }
    // 버튼 상태 새로고침
    observeSignupData();
}, 500);

const init = async () => {
    await authCheckReverse();
    prependChild(document.body, Header('커뮤니티', 1));
    observeSignupData();
    addEventForInputElements();
    signupClick();
    uploadProfileImage();
};

init();
