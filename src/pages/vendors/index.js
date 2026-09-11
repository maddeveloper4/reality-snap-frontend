import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { vendorAPI, userAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { CITY } from '@/utils/locations';
import {
  FiSearch, FiMapPin, FiStar, FiChevronDown, FiHeart, FiShield, FiBriefcase, FiCheckCircle, FiCheck
} from 'react-icons/fi';
import {
  MdOutlineDesignServices, MdOutlineElectricalServices,
  MdOutlineChair, MdOutlineGavel, MdOutlineApps, MdOutlineWidgets
} from 'react-icons/md';
import { FiHome, FiSettings, FiGrid, FiSun, FiMap } from 'react-icons/fi';

const CustomHomeIcon = () => (
  <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M26.027 17.7867L18.8403 23.3867C17.6403 24.3201 16.667 26.3067 16.667 27.8134V37.6934C16.667 40.7867 19.187 43.3201 22.2803 43.3201H37.7203C40.8137 43.3201 43.3337 40.7867 43.3337 37.7067V28.0001C43.3337 26.3867 42.2537 24.3201 40.9337 23.4001L32.6937 17.6267C30.827 16.3201 27.827 16.3867 26.027 17.7867Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M28 38H32C34.2 38 36 36.2 36 34V30C36 27.8 34.2 26 32 26H28C25.8 26 24 27.8 24 30V34C24 36.2 25.8 38 28 38Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M30 26V38" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M24 32H36" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const CustomVastuIcon = () => (
  <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
    <mask id="path-2-outside-1_2867_15125" maskUnits="userSpaceOnUse" x="12.5938" y="12.5938" width="35" height="35" fill="black">
      <rect fill="white" x="12.5938" y="12.5938" width="35" height="35"/>
      <path d="M44.8289 28.3613C44.1363 27.7118 43.9329 26.6916 44.3258 25.8274L45.1493 23.9974C45.1884 23.9082 45.1925 23.8051 45.1535 23.7159C45.1145 23.6267 45.0434 23.5514 44.9501 23.5194L43.0731 22.8099C42.1855 22.474 41.6072 21.6113 41.6393 20.6622L41.7034 18.6566C41.7034 18.5562 41.6672 18.4642 41.6003 18.3931C41.5292 18.3221 41.4331 18.283 41.3369 18.29L39.3318 18.3541C38.3898 18.3792 37.5203 17.8078 37.1845 16.92L36.4753 15.0426C36.439 14.9492 36.368 14.8781 36.2788 14.8391C36.1854 14.8001 36.0865 14.8029 35.9973 14.8433L34.1678 15.667C33.301 16.0558 32.2839 15.8565 31.6345 15.1638L30.2606 13.7004C30.1254 13.5582 29.876 13.5582 29.7394 13.7004L28.3655 15.1638C27.7162 15.8565 26.6962 16.06 25.8322 15.667L24.0027 14.8433C23.9135 14.8043 23.8104 14.8001 23.7212 14.8391C23.632 14.8781 23.5568 14.9492 23.5247 15.0426L22.8155 16.92C22.4796 17.8078 21.6129 18.3792 20.6682 18.3541L18.663 18.29C18.5669 18.283 18.4708 18.3262 18.3997 18.3931C18.3286 18.4642 18.2924 18.5576 18.2966 18.6566L18.3607 20.6622C18.3885 21.6113 17.8145 22.4741 16.9268 22.8099L15.0499 23.5194C14.9565 23.5556 14.8855 23.6267 14.8465 23.7159C14.8075 23.8093 14.8102 23.9082 14.8506 23.9974L15.6742 25.8274C16.0629 26.6943 15.8637 27.7118 15.1711 28.3613L13.708 29.7355C13.6369 29.8038 13.5938 29.8958 13.5938 29.9962C13.5938 30.0965 13.6328 30.1885 13.708 30.2568L15.1711 31.6311C15.8637 32.2805 16.0671 33.3008 15.6742 34.1649L14.8506 35.9949C14.8116 36.0841 14.8075 36.1872 14.8465 36.2764C14.8855 36.3656 14.9565 36.4409 15.0499 36.473L16.9268 37.1824C17.8145 37.5183 18.3927 38.381 18.3607 39.3302L18.2966 41.3358C18.2966 41.4361 18.3328 41.5281 18.3997 41.5992C18.468 41.6703 18.5641 41.7065 18.663 41.7023L20.6682 41.6382C21.6171 41.6062 22.4796 42.1845 22.8155 43.0724L23.5247 44.9498C23.5609 45.0431 23.632 45.1142 23.7212 45.1532C23.8145 45.1895 23.9135 45.1895 24.0027 45.1491L25.8322 44.3253C26.6962 43.9323 27.7161 44.1358 28.3655 44.8285L29.7394 46.292C29.8077 46.363 29.8997 46.4062 30 46.4062C30.1003 46.4062 30.1923 46.3672 30.2606 46.292L31.6345 44.8285C32.2838 44.1358 33.3038 43.9323 34.1678 44.3253L35.9973 45.1491C36.0865 45.1881 36.1896 45.1923 36.2788 45.1532C36.368 45.1142 36.4432 45.0431 36.4753 44.9498L37.1845 43.0724C37.5204 42.1845 38.3899 41.602 39.3318 41.6382L41.337 41.7023C41.4331 41.7065 41.5292 41.6661 41.6003 41.5992C41.6714 41.5309 41.7076 41.4347 41.7034 41.3358L41.6393 39.3302C41.6115 38.381 42.1855 37.5183 43.0732 37.1824L44.9501 36.473C45.0435 36.4367 45.1145 36.3656 45.1535 36.2764C45.1926 36.1831 45.1898 36.0841 45.1494 35.9949L44.3258 34.1649C43.9371 33.298 44.1363 32.2806 44.8289 31.6311L46.292 30.2568C46.3631 30.1885 46.4062 30.0965 46.4062 29.9962C46.4062 29.8958 46.3672 29.8038 46.292 29.7355L44.8289 28.3613ZM43.6779 34.459L44.3481 35.9434L42.8279 36.5176C41.6546 36.9594 40.8938 38.1023 40.93 39.3581L40.9802 40.9846L39.3541 40.9344C38.1014 40.8954 36.9602 41.6591 36.5143 42.8327L35.9402 44.3561L34.4562 43.6857C33.315 43.1686 31.9661 43.4362 31.1105 44.3533L29.9972 45.538L28.8838 44.3533C28.3167 43.7498 27.535 43.425 26.7435 43.425C26.3367 43.425 25.9228 43.51 25.5382 43.6857L24.0542 44.356L23.4801 42.8327C23.0384 41.6591 21.8888 40.8954 20.6403 40.9344L19.0142 40.9846L19.0643 39.3581C19.1034 38.1051 18.3398 36.9636 17.1665 36.5176L15.6463 35.9434L16.3165 34.459C16.8335 33.3133 16.5659 31.9684 15.6491 31.1126L14.4646 29.999L15.6491 28.8854C16.5618 28.0254 16.8293 26.6805 16.3165 25.539L15.6463 24.0546L17.1665 23.4804C18.3398 23.0385 19.1006 21.8957 19.0643 20.6399L19.0142 19.0134L20.6403 19.0636C21.8888 19.1096 23.0342 18.343 23.4801 17.1653L24.0542 15.6419L25.5382 16.3123C26.6836 16.8294 28.0283 16.5618 28.8838 15.6447L29.9972 14.46L31.1105 15.6447C31.9703 16.5576 33.315 16.8252 34.4562 16.3123L35.9402 15.6419L36.5143 17.1653C36.956 18.3388 38.0986 19.1068 39.3541 19.0636L40.9802 19.0134L40.93 20.6399C40.891 21.8929 41.6546 23.0344 42.8279 23.4804L44.3481 24.0546L43.6779 25.539C43.1609 26.6846 43.4285 28.0296 44.3453 28.8854L45.5297 29.999L44.3453 31.1126C43.4326 31.9726 43.1651 33.3175 43.6779 34.459Z"/>
    </mask>
    <path d="M44.8289 28.3613C44.1363 27.7118 43.9329 26.6916 44.3258 25.8274L45.1493 23.9974C45.1884 23.9082 45.1925 23.8051 45.1535 23.7159C45.1145 23.6267 45.0434 23.5514 44.9501 23.5194L43.0731 22.8099C42.1855 22.474 41.6072 21.6113 41.6393 20.6622L41.7034 18.6566C41.7034 18.5562 41.6672 18.4642 41.6003 18.3931C41.5292 18.3221 41.4331 18.283 41.3369 18.29L39.3318 18.3541C38.3898 18.3792 37.5203 17.8078 37.1845 16.92L36.4753 15.0426C36.439 14.9492 36.368 14.8781 36.2788 14.8391C36.1854 14.8001 36.0865 14.8029 35.9973 14.8433L34.1678 15.667C33.301 16.0558 32.2839 15.8565 31.6345 15.1638L30.2606 13.7004C30.1254 13.5582 29.876 13.5582 29.7394 13.7004L28.3655 15.1638C27.7162 15.8565 26.6962 16.06 25.8322 15.667L24.0027 14.8433C23.9135 14.8043 23.8104 14.8001 23.7212 14.8391C23.632 14.8781 23.5568 14.9492 23.5247 15.0426L22.8155 16.92C22.4796 17.8078 21.6129 18.3792 20.6682 18.3541L18.663 18.29C18.5669 18.283 18.4708 18.3262 18.3997 18.3931C18.3286 18.4642 18.2924 18.5576 18.2966 18.6566L18.3607 20.6622C18.3885 21.6113 17.8145 22.4741 16.9268 22.8099L15.0499 23.5194C14.9565 23.5556 14.8855 23.6267 14.8465 23.7159C14.8075 23.8093 14.8102 23.9082 14.8506 23.9974L15.6742 25.8274C16.0629 26.6943 15.8637 27.7118 15.1711 28.3613L13.708 29.7355C13.6369 29.8038 13.5938 29.8958 13.5938 29.9962C13.5938 30.0965 13.6328 30.1885 13.708 30.2568L15.1711 31.6311C15.8637 32.2805 16.0671 33.3008 15.6742 34.1649L14.8506 35.9949C14.8116 36.0841 14.8075 36.1872 14.8465 36.2764C14.8855 36.3656 14.9565 36.4409 15.0499 36.473L16.9268 37.1824C17.8145 37.5183 18.3927 38.381 18.3607 39.3302L18.2966 41.3358C18.2966 41.4361 18.3328 41.5281 18.3997 41.5992C18.468 41.6703 18.5641 41.7065 18.663 41.7023L20.6682 41.6382C21.6171 41.6062 22.4796 42.1845 22.8155 43.0724L23.5247 44.9498C23.5609 45.0431 23.632 45.1142 23.7212 45.1532C23.8145 45.1895 23.9135 45.1895 24.0027 45.1491L25.8322 44.3253C26.6962 43.9323 27.7161 44.1358 28.3655 44.8285L29.7394 46.292C29.8077 46.363 29.8997 46.4062 30 46.4062C30.1003 46.4062 30.1923 46.3672 30.2606 46.292L31.6345 44.8285C32.2838 44.1358 33.3038 43.9323 34.1678 44.3253L35.9973 45.1491C36.0865 45.1881 36.1896 45.1923 36.2788 45.1532C36.368 45.1142 36.4432 45.0431 36.4753 44.9498L37.1845 43.0724C37.5204 42.1845 38.3899 41.602 39.3318 41.6382L41.337 41.7023C41.4331 41.7065 41.5292 41.6661 41.6003 41.5992C41.6714 41.5309 41.7076 41.4347 41.7034 41.3358L41.6393 39.3302C41.6115 38.381 42.1855 37.5183 43.0732 37.1824L44.9501 36.473C45.0435 36.4367 45.1145 36.3656 45.1535 36.2764C45.1926 36.1831 45.1898 36.0841 45.1494 35.9949L44.3258 34.1649C43.9371 33.298 44.1363 32.2806 44.8289 31.6311L46.292 30.2568C46.3631 30.1885 46.4062 30.0965 46.4062 29.9962C46.4062 29.8958 46.3672 29.8038 46.292 29.7355L44.8289 28.3613ZM43.6779 34.459L44.3481 35.9434L42.8279 36.5176C41.6546 36.9594 40.8938 38.1023 40.93 39.3581L40.9802 40.9846L39.3541 40.9344C38.1014 40.8954 36.9602 41.6591 36.5143 42.8327L35.9402 44.3561L34.4562 43.6857C33.315 43.1686 31.9661 43.4362 31.1105 44.3533L29.9972 45.538L28.8838 44.3533C28.3167 43.7498 27.535 43.425 26.7435 43.425C26.3367 43.425 25.9228 43.51 25.5382 43.6857L24.0542 44.356L23.4801 42.8327C23.0384 41.6591 21.8888 40.8954 20.6403 40.9344L19.0142 40.9846L19.0643 39.3581C19.1034 38.1051 18.3398 36.9636 17.1665 36.5176L15.6463 35.9434L16.3165 34.459C16.8335 33.3133 16.5659 31.9684 15.6491 31.1126L14.4646 29.999L15.6491 28.8854C16.5618 28.0254 16.8293 26.6805 16.3165 25.539L15.6463 24.0546L17.1665 23.4804C18.3398 23.0385 19.1006 21.8957 19.0643 20.6399L19.0142 19.0134L20.6403 19.0636C21.8888 19.1096 23.0342 18.343 23.4801 17.1653L24.0542 15.6419L25.5382 16.3123C26.6836 16.8294 28.0283 16.5618 28.8838 15.6447L29.9972 14.46L31.1105 15.6447C31.9703 16.5576 33.315 16.8252 34.4562 16.3123L35.9402 15.6419L36.5143 17.1653C36.956 18.3388 38.0986 19.1068 39.3541 19.0636L40.9802 19.0134L40.93 20.6399C40.891 21.8929 41.6546 23.0344 42.8279 23.4804L44.3481 24.0546L43.6779 25.539C43.1609 26.6846 43.4285 28.0296 44.3453 28.8854L45.5297 29.999L44.3453 31.1126C43.4326 31.9726 43.1651 33.3175 43.6779 34.459Z" fill="currentColor"/>
    <path d="M44.8289 28.3613C44.1363 27.7118 43.9329 26.6916 44.3258 25.8274L45.1493 23.9974C45.1884 23.9082 45.1925 23.8051 45.1535 23.7159C45.1145 23.6267 45.0434 23.5514 44.9501 23.5194L43.0731 22.8099C42.1855 22.474 41.6072 21.6113 41.6393 20.6622L41.7034 18.6566C41.7034 18.5562 41.6672 18.4642 41.6003 18.3931C41.5292 18.3221 41.4331 18.283 41.3369 18.29L39.3318 18.3541C38.3898 18.3792 37.5203 17.8078 37.1845 16.92L36.4753 15.0426C36.439 14.9492 36.368 14.8781 36.2788 14.8391C36.1854 14.8001 36.0865 14.8029 35.9973 14.8433L34.1678 15.667C33.301 16.0558 32.2839 15.8565 31.6345 15.1638L30.2606 13.7004C30.1254 13.5582 29.876 13.5582 29.7394 13.7004L28.3655 15.1638C27.7162 15.8565 26.6962 16.06 25.8322 15.667L24.0027 14.8433C23.9135 14.8043 23.8104 14.8001 23.7212 14.8391C23.632 14.8781 23.5568 14.9492 23.5247 15.0426L22.8155 16.92C22.4796 17.8078 21.6129 18.3792 20.6682 18.3541L18.663 18.29C18.5669 18.283 18.4708 18.3262 18.3997 18.3931C18.3286 18.4642 18.2924 18.5576 18.2966 18.6566L18.3607 20.6622C18.3885 21.6113 17.8145 22.4741 16.9268 22.8099L15.0499 23.5194C14.9565 23.5556 14.8855 23.6267 14.8465 23.7159C14.8075 23.8093 14.8102 23.9082 14.8506 23.9974L15.6742 25.8274C16.0629 26.6943 15.8637 27.7118 15.1711 28.3613L13.708 29.7355C13.6369 29.8038 13.5938 29.8958 13.5938 29.9962C13.5938 30.0965 13.6328 30.1885 13.708 30.2568L15.1711 31.6311C15.8637 32.2805 16.0671 33.3008 15.6742 34.1649L14.8506 35.9949C14.8116 36.0841 14.8075 36.1872 14.8465 36.2764C14.8855 36.3656 14.9565 36.4409 15.0499 36.473L16.9268 37.1824C17.8145 37.5183 18.3927 38.381 18.3607 39.3302L18.2966 41.3358C18.2966 41.4361 18.3328 41.5281 18.3997 41.5992C18.468 41.6703 18.5641 41.7065 18.663 41.7023L20.6682 41.6382C21.6171 41.6062 22.4796 42.1845 22.8155 43.0724L23.5247 44.9498C23.5609 45.0431 23.632 45.1142 23.7212 45.1532C23.8145 45.1895 23.9135 45.1895 24.0027 45.1491L25.8322 44.3253C26.6962 43.9323 27.7161 44.1358 28.3655 44.8285L29.7394 46.292C29.8077 46.363 29.8997 46.4062 30 46.4062C30.1003 46.4062 30.1923 46.3672 30.2606 46.292L31.6345 44.8285C32.2838 44.1358 33.3038 43.9323 34.1678 44.3253L35.9973 45.1491C36.0865 45.1881 36.1896 45.1923 36.2788 45.1532C36.368 45.1142 36.4432 45.0431 36.4753 44.9498L37.1845 43.0724C37.5204 42.1845 38.3899 41.602 39.3318 41.6382L41.337 41.7023C41.4331 41.7065 41.5292 41.6661 41.6003 41.5992C41.6714 41.5309 41.7076 41.4347 41.7034 41.3358L41.6393 39.3302C41.6115 38.381 42.1855 37.5183 43.0732 37.1824L44.9501 36.473C45.0435 36.4367 45.1145 36.3656 45.1535 36.2764C45.1926 36.1831 45.1898 36.0841 45.1494 35.9949L44.3258 34.1649C43.9371 33.298 44.1363 32.2806 44.8289 31.6311L46.292 30.2568C46.3631 30.1885 46.4062 30.0965 46.4062 29.9962C46.4062 29.8958 46.3672 29.8038 46.292 29.7355L44.8289 28.3613ZM43.6779 34.459L44.3481 35.9434L42.8279 36.5176C41.6546 36.9594 40.8938 38.1023 40.93 39.3581L40.9802 40.9846L39.3541 40.9344C38.1014 40.8954 36.9602 41.6591 36.5143 42.8327L35.9402 44.3561L34.4562 43.6857C33.315 43.1686 31.9661 43.4362 31.1105 44.3533L29.9972 45.538L28.8838 44.3533C28.3167 43.7498 27.535 43.425 26.7435 43.425C26.3367 43.425 25.9228 43.51 25.5382 43.6857L24.0542 44.356L23.4801 42.8327C23.0384 41.6591 21.8888 40.8954 20.6403 40.9344L19.0142 40.9846L19.0643 39.3581C19.1034 38.1051 18.3398 36.9636 17.1665 36.5176L15.6463 35.9434L16.3165 34.459C16.8335 33.3133 16.5659 31.9684 15.6491 31.1126L14.4646 29.999L15.6491 28.8854C16.5618 28.0254 16.8293 26.6805 16.3165 25.539L15.6463 24.0546L17.1665 23.4804C18.3398 23.0385 19.1006 21.8957 19.0643 20.6399L19.0142 19.0134L20.6403 19.0636C21.8888 19.1096 23.0342 18.343 23.4801 17.1653L24.0542 15.6419L25.5382 16.3123C26.6836 16.8294 28.0283 16.5618 28.8838 15.6447L29.9972 14.46L31.1105 15.6447C31.9703 16.5576 33.315 16.8252 34.4562 16.3123L35.9402 15.6419L36.5143 17.1653C36.956 18.3388 38.0986 19.1068 39.3541 19.0636L40.9802 19.0134L40.93 20.6399C40.891 21.8929 41.6546 23.0344 42.8279 23.4804L44.3481 24.0546L43.6779 25.539C43.1609 26.6846 43.4285 28.0296 44.3453 28.8854L45.5297 29.999L44.3453 31.1126C43.4326 31.9726 43.1651 33.3175 43.6779 34.459Z" stroke="currentColor" strokeWidth="0.8" mask="url(#path-2-outside-1_2867_15125)"/>
    <path d="M35.0674 17.1436C35.22 17.1436 35.3671 17.2001 35.4795 17.3125L42.6475 24.4795L42.6514 24.4844C42.7513 24.5908 42.8154 24.7337 42.8154 24.8916V35.0264C42.8154 35.1789 42.7596 35.3261 42.6475 35.4385L35.4756 42.6104C35.3691 42.7103 35.2253 42.7744 35.0674 42.7744H24.9326C24.78 42.7744 24.6329 42.7187 24.5205 42.6064L17.3535 35.4385L17.3486 35.4346C17.2487 35.3281 17.1846 35.1843 17.1846 35.0264V24.8916C17.1846 24.739 17.2412 24.5919 17.3535 24.4795L24.5254 17.3076C24.6318 17.2078 24.7748 17.1436 24.9326 17.1436H35.0674ZM18.3506 25.1299V34.7832L25.1758 41.6094H34.8291L41.6543 34.7832V25.1299L34.8291 18.3047H25.1758L18.3506 25.1299Z" fill="currentColor" stroke="currentColor" strokeWidth="0.4"/>
    <path d="M30 19.4092C35.8138 19.4094 40.5439 24.1418 40.5439 29.9541C40.5438 35.7678 35.8121 40.4979 30 40.498C24.1862 40.498 19.4553 35.7663 19.4551 29.9541C19.4551 24.1401 24.1876 19.4092 30 19.4092ZM30 20.5703C24.8262 20.5703 20.6162 24.7803 20.6162 29.9541C20.6164 35.1277 24.826 39.3369 30 39.3369C35.1735 39.3367 39.3826 35.1276 39.3828 29.9541C39.3828 24.7804 35.1736 20.5705 30 20.5703Z" fill="currentColor" stroke="currentColor" strokeWidth="0.4"/>
    <path d="M29.665 21.6035C29.8527 21.4159 30.1551 21.4159 30.3428 21.6035L32.5498 23.8105H35.6699C35.9345 23.8107 36.1504 24.0264 36.1504 24.291V27.4102L38.3281 29.5879H38.334L38.3643 29.6201C38.4482 29.7097 38.501 29.8289 38.501 29.959C38.5009 30.0865 38.4539 30.2073 38.3613 30.2998L36.1543 32.5068V35.627C36.1542 35.8916 35.9385 36.1074 35.6738 36.1074H32.5547L30.3477 38.3145L30.3447 38.3164C30.2513 38.4042 30.132 38.4541 30.0059 38.4541C29.8824 38.454 29.7612 38.4106 29.665 38.3145L27.458 36.1074H24.3379C24.0734 36.1072 23.8576 35.8915 23.8574 35.627V32.5068L21.6484 30.2979C21.5643 30.2083 21.5118 30.0892 21.5117 29.959C21.5117 29.8314 21.5578 29.7098 21.6504 29.6172L23.8574 27.4102V24.291C23.8574 24.0264 24.0733 23.8108 24.3379 23.8105H27.458L29.665 21.6035ZM30 37.2939L31.1895 36.1045H28.8105L30 37.2939ZM33.5098 35.1436H35.1875V33.4658L33.5098 35.1436ZM24.8115 27.8047V32.1055L27.8496 35.1436H32.1494L35.1875 32.1055V27.8047L32.1494 24.7666H27.8496L24.8115 27.8047ZM24.8125 35.1416H26.4912L24.8125 33.4629V35.1416ZM22.6621 29.957L23.8516 31.1465V28.7676L22.6621 29.957ZM36.1484 31.1455L37.3379 29.9551L36.1484 28.7656V31.1455ZM24.8086 26.4492L26.4873 24.7715H24.8086V26.4492ZM35.1836 26.4453V24.7676H33.5049L35.1836 26.4453ZM28.8105 23.8066H31.1895L30 22.6162L28.8105 23.8066Z" fill="currentColor" stroke="currentColor" strokeWidth="0.2"/>
  </svg>
);

const categories = [
  { id: '', name: 'All', icon: <CustomHomeIcon />, iconColor: 'text-[#0E9B00]', bg: 'bg-[#F4FDF4]' },
  { id: 'home_vastu', name: 'Home Vastu', icon: <CustomVastuIcon />, iconColor: 'text-blue-500', bg: 'bg-blue-50' },
  { id: 'property_management', name: 'Property Management', icon: <FiSettings size={28} />, iconColor: 'text-purple-500', bg: 'bg-purple-50' },
  { id: 'interiors', name: 'Interiors', icon: <MdOutlineDesignServices size={28} />, iconColor: 'text-teal-500', bg: 'bg-teal-50' },
  { id: 'legal_analysis', name: 'Legal Analysis', icon: <MdOutlineGavel size={28} />, iconColor: 'text-slate-600', bg: 'bg-slate-100' },
  { id: 'furniture', name: 'Furniture', icon: <MdOutlineChair size={28} />, iconColor: 'text-rose-500', bg: 'bg-rose-50' },
  { id: 'electrical', name: 'Electrical', icon: <MdOutlineElectricalServices size={28} />, iconColor: 'text-yellow-600', bg: 'bg-yellow-50' },
  { id: 'decor', name: 'Decor', icon: <MdOutlineWidgets size={28} />, iconColor: 'text-indigo-500', bg: 'bg-indigo-50' },
  { id: 'flooring_tiles', name: 'Flooring & Tiles', icon: <FiGrid size={28} />, iconColor: 'text-emerald-500', bg: 'bg-emerald-50' },
];

export default function VendorsPage() {
  const { user } = useAuth();
  const [savedVendorIds, setSavedVendorIds] = useState(new Set());
  const [vendors, setVendors] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');

  // Custom dropdown states
  const [isRatingOpen, setIsRatingOpen] = useState(false);
  const [rating, setRating] = useState('');
  const ratingRef = useRef(null);

  // Sidebar Filter States
  const [locationSearch, setLocationSearch] = useState('');
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [selectedSpecializations, setSelectedSpecializations] = useState([]);
  const [selectedSubcategories, setSelectedSubcategories] = useState([]);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(50000000);

  // Search Specialization State
  const [searchSpec, setSearchSpec] = useState('');
  const [isSearchSpecOpen, setIsSearchSpecOpen] = useState(false);
  const searchSpecRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (ratingRef.current && !ratingRef.current.contains(event.target)) {
        setIsRatingOpen(false);
      }
      if (searchSpecRef.current && !searchSpecRef.current.contains(event.target)) {
        setIsSearchSpecOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => { setPage(1); }, [selectedCategory, rating, selectedLocations, selectedSpecializations, minPrice, maxPrice, searchSpec, search]);

  useEffect(() => { fetchVendors(); }, [selectedCategory, rating, selectedLocations, selectedSpecializations, minPrice, maxPrice, searchSpec, search, page]);

  useEffect(() => {
    if (user) {
      fetchSavedVendors();
    } else {
      setSavedVendorIds(new Set());
    }
  }, [user]);

  const fetchSavedVendors = async () => {
    try {
      const { data } = await userAPI.getSavedVendors();
      setSavedVendorIds(new Set(data.data.map(v => v._id)));
    } catch (err) {
      console.error('Failed to fetch saved vendors');
    }
  };

  const toggleSave = async (vendorId, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error('Please login to save vendors');
      return;
    }
    const isSaved = savedVendorIds.has(vendorId);

    // Optimistic update
    const newSet = new Set(savedVendorIds);
    if (isSaved) newSet.delete(vendorId);
    else newSet.add(vendorId);
    setSavedVendorIds(newSet);

    try {
      if (isSaved) {
        await userAPI.unsaveVendor(vendorId);
        toast.success('Vendor removed from saved list');
      } else {
        await userAPI.saveVendor(vendorId);
        toast.success('Vendor saved successfully');
      }
    } catch (err) {
      // Revert on failure
      const revertSet = new Set(savedVendorIds);
      if (isSaved) revertSet.add(vendorId);
      else revertSet.delete(vendorId);
      setSavedVendorIds(revertSet);
      toast.error('Failed to update saved status');
    }
  };

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const params = { city: CITY, limit: 12, page };
      if (selectedCategory) params.category = selectedCategory;
      if (search) params.search = search;
      if (rating) params.rating = rating;
      if (selectedLocations.length > 0) {
        // If multiple, just use the first for the global city filter or combine into search
        params.city = selectedLocations.join(' ');
      }
      if (selectedSpecializations.length > 0) {
        params.specializations = searchSpec ? [...selectedSpecializations, searchSpec] : selectedSpecializations;
      } else if (searchSpec) {
        params.specializations = [searchSpec];
      }
      if (minPrice !== 50000 || maxPrice !== 1000000) {
        params.minPrice = minPrice;
        params.maxPrice = maxPrice;
      }

      const { data } = await vendorAPI.getAll(params);
      setVendors(data.data || []);
      setTotal(data.meta?.total ?? (data.data?.length || 0));
      setTotalPages(data.meta?.totalPages || 1);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const displayVendors = vendors;

  return (
    <>
      <Head>
        <title>Vendors & Services Marketplace · Reality Snap</title>
        <meta name="description" content="Connect with trusted property-related service providers in Hyderabad." />
      </Head>

      <div className="bg-[#F4F6F9] min-h-screen pb-20 relative">

        {/* Hero Background (Absolutely positioned behind everything) */}
        <div className="absolute top-0 left-0 right-0 h-[calc(100vh-64px)] bg-[#183129] z-0 overflow-hidden">
          <img src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/vendors-bg.png" alt="Vendors Hero" className="w-full h-full object-cover opacity-80" onError={(e) => { e.target.onerror = null; e.target.src = 'https://via.placeholder.com/1200x400'; }} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#183129]/80 to-transparent mix-blend-multiply"></div>
        </div>

        {/* Content Wrapper */}
        <div className="relative z-10 w-full flex flex-col">

          {/* Hero Text Spacer */}
          <div className="h-[calc(50vh-32px)] flex flex-col items-center justify-end px-4 text-center pb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-lg">Vendors</h1>
            <p className="text-sm md:text-base text-white/95 drop-shadow-lg max-w-2xl leading-relaxed">
              Connect with trusted property-related vendors in Hyderabad across 7 categories. From interiors to property management, find the right professional for your needs.
            </p>
          </div>

          {/* Sticky Search Bar */}
          <div className="w-[95%] max-w-[1000px] mx-auto sticky top-[120px] z-50">
            <form onSubmit={(e) => { e.preventDefault(); fetchVendors(); setIsRatingOpen(false); }} className="w-full flex flex-col md:flex-row gap-6 items-center bg-white dark:bg-slate-900 p-6 rounded-[16px] shadow-sm">
              
              {/* Inputs Container */}
              <div className="flex-1 flex flex-col md:flex-row w-full bg-white dark:bg-slate-900 border border-[#E6E9ED] dark:border-slate-800 rounded-[12px] divide-y md:divide-y-0 md:divide-x divide-[#E6E9ED] dark:divide-slate-800 shadow-sm">
                
                {/* Search Location */}
                <div className="flex-1 flex items-center px-4 relative h-[52px]">
                  <FiMapPin className="text-[#626A78] absolute left-4 size-4" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by location"
                    className="w-full pl-8 py-0 h-full bg-transparent text-sm focus:outline-none text-[#1D293D] placeholder-[#626A78] font-medium"
                  />
                </div>

                {/* Custom Rating Dropdown */}
                <div className="w-full md:w-[180px] relative h-[52px]" ref={ratingRef}>
                  <div
                    className="w-full h-full flex items-center justify-between px-5 cursor-pointer"
                    onClick={() => setIsRatingOpen(!isRatingOpen)}
                  >
                    <span className="text-sm font-bold text-[#4B566B]">
                      {rating ? `${rating} Stars & Up` : 'Rating'}
                    </span>
                    <FiChevronDown className="text-[#4B566B]" />
                  </div>

                  {isRatingOpen && (
                    <div className="absolute top-full left-0 mt-2 w-full bg-white dark:bg-slate-900 border border-[#E6E9ED] dark:border-slate-800 shadow-xl rounded-[12px] py-2 z-50">
                      <div className="px-4 py-2 hover:bg-slate-50 dark:bg-slate-800/50 cursor-pointer flex items-center justify-between" onClick={() => { setRating(''); setIsRatingOpen(false); }}>
                        <span className="text-sm font-bold text-[#1D293D]">All Ratings</span>
                      </div>
                      {[5, 4, 3, 2, 1].map(num => (
                        <div key={num} className="px-4 py-2 hover:bg-slate-50 dark:bg-slate-800/50 cursor-pointer flex items-center gap-2" onClick={() => { setRating(num.toString()); setIsRatingOpen(false); }}>
                          <span className="text-sm font-bold text-[#1D293D]">{num}</span>
                          <div className="flex gap-0.5">
                            {[...Array(5)].map((_, i) => (
                              <FiStar key={i} size={14} className={i < num ? "fill-[#0E9B00] text-[#0E9B00]" : "fill-slate-200 text-slate-200"} />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Specialization */}
                <div className="w-full md:w-[220px] relative h-[52px]" ref={searchSpecRef}>
                  <div
                    className="w-full h-full pl-5 pr-5 flex items-center justify-between cursor-pointer"
                    onClick={() => setIsSearchSpecOpen(!isSearchSpecOpen)}
                  >
                    <span className={`text-sm font-bold ${searchSpec ? 'text-[#1D293D] dark:text-white' : 'text-[#4B566B] dark:text-slate-300'}`}>
                      {searchSpec || 'Specialization'}
                    </span>
                    <FiChevronDown className="text-[#4B566B]" size={16} />
                  </div>

                  {isSearchSpecOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-[#E6E9ED] rounded-[12px] py-2 z-50 shadow-xl">
                      {['Residential Interiors', 'Commercial Spaces', 'Turnkey Projects'].map((spec) => (
                        <div
                          key={spec}
                          className="px-5 py-3 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer text-sm font-bold text-[#1D293D] dark:text-white"
                          onClick={() => { setSearchSpec(spec); setIsSearchSpecOpen(false); }}
                        >
                          {spec}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Search Button */}
              <button type="submit" className="w-full md:w-[120px] h-[52px] bg-white dark:bg-slate-900 border border-[#0E9B00] text-[#0E9B00] font-bold text-sm rounded-[12px] hover:bg-[#ECFCE6] transition-colors flex items-center justify-center gap-2 shrink-0 shadow-sm">
                <FiSearch size={16} /> Search
              </button>
            </form>
          </div>

          {/* Spacer to complete hero height */}
          <div className="h-[calc(50vh-120px)]"></div>

          <div className="w-full bg-[#F4F6F9] relative z-10 pt-8">
            <div className="max-w-[1248px] mx-auto px-4 w-full">

              {/* Categories Grid */}
              <div className="w-full mb-16">
                <div className="flex flex-wrap justify-center gap-6 w-full">
                  {categories.map((cat, i) => (
                    <button
                      key={cat.id || 'all'}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`flex flex-col items-center justify-center text-center transition-all bg-white dark:bg-slate-900 rounded-[20px] p-4 h-[143px] ${i < 5 ? 'w-[calc(20%-19.2px)]' : 'w-[calc(25%-18px)]'} ${selectedCategory === cat.id ? 'border border-[#0E9B00] shadow-[0_8px_24px_0_rgba(149,157,165,0.2)]' : 'border border-slate-100 dark:border-slate-800/50 hover:border-slate-300 dark:border-slate-700 shadow-[0_8px_24px_0_rgba(149,157,165,0.2)]'}`}
                    >
                      <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-3 transition-colors shrink-0 ${cat.bg}`}>
                        <div className={cat.iconColor}>
                          {cat.icon}
                        </div>
                      </div>
                      <span className={`text-[14px] font-bold px-1 leading-tight ${selectedCategory === cat.id ? 'text-[#0E9B00]' : 'text-[#626A78]'}`}>{cat.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col lg:flex-row gap-8">

                {/* Sidebar Filters */}
                <div className="w-full lg:w-[280px] shrink-0 bg-white dark:bg-slate-900 rounded-[16px] shadow-[2px_0px_11px_0px_rgba(0,0,0,0.14)] border border-[#E6E9ED] dark:border-slate-800 p-[20px] self-start">
                  <div className="flex items-center justify-between mb-6 border-b border-slate-200 dark:border-slate-800 pb-4">
                    <h2 className="text-lg font-bold text-[#1D293D] dark:text-white">Filters</h2>
                    <button
                      onClick={() => {
                        setSelectedLocations([]);
                        setSelectedSpecializations([]);
                        setSelectedSubcategories([]);
                        setRating('');
                        setMinPrice(50000);
                        setMaxPrice(1000000);
                        setLocationSearch('');
                      }}
                      className="text-xs font-bold text-[#0E9B00] hover:underline"
                    >
                      Clear All
                    </button>
                  </div>

                  <div className="space-y-[26px]">

                    {/* Subcategory */}
                    <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
                      <h3 className="text-[13px] font-bold text-[#1D293D] dark:text-white mb-4">Subcategory</h3>
                      <div className="flex flex-wrap gap-2">
                        {['Electrical Installation', 'Lighting Installation', 'Solar Solutions', 'CCTV Installation', 'EV Charging Station', 'Generator & Inverter', 'Electrical Maintenance', 'Smart Home Automation'].map(sub => {
                          const isSelected = selectedSubcategories.includes(sub);
                          return (
                            <span
                              key={sub}
                              onClick={() => setSelectedSubcategories(prev => isSelected ? prev.filter(s => s !== sub) : [...prev, sub])}
                              className={`px-3 py-1.5 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${isSelected ? 'bg-[#0E9B00] text-white border border-[#0E9B00]' : 'bg-[#F8F9FA] dark:bg-slate-800 text-[#4B566B] dark:text-slate-300 border border-[#E6E9ED] dark:border-slate-700 hover:border-[#0E9B00]'}`}
                            >
                              {sub}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Location */}
                    <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
                      <h3 className="text-[13px] font-bold text-[#1D293D] dark:text-white mb-4">Location</h3>
                      <div className="relative mb-4">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4B566B] size-3.5" />
                        <input
                          type="text"
                          placeholder="Search location"
                          value={locationSearch}
                          onChange={(e) => setLocationSearch(e.target.value)}
                          className="w-full pl-8 py-2 bg-white dark:bg-slate-900 border border-[#E6E9ED] dark:border-slate-800 rounded-lg text-xs font-medium text-[#1D293D] dark:text-white placeholder-[#626A78] focus:outline-none focus:border-[#0E9B00]"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {['Hyderabad', 'Secunderabad', 'Kondapur', 'Madhapur', 'HITEC City', 'Banjara Hills', 'Gachibowli']
                          .filter(loc => loc.toLowerCase().includes(locationSearch.toLowerCase()))
                          .map(loc => {
                            const isSelected = selectedLocations.includes(loc);
                            return (
                              <button
                                key={loc}
                                onClick={() => setSelectedLocations(prev => isSelected ? prev.filter(l => l !== loc) : [...prev, loc])}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold transition-colors ${isSelected ? 'bg-[#2B3C9B] text-white border border-[#2B3C9B]' : 'bg-[#F8F9FA] dark:bg-slate-800 text-[#4B566B] dark:text-slate-300 border border-[#E6E9ED] dark:border-slate-700 hover:border-[#2B3C9B]'}`}
                              >
                                {loc} {isSelected ? <FiCheckCircle size={10} /> : <span className="text-slate-400 font-normal">+</span>}
                              </button>
                            );
                          })}
                      </div>
                    </div>

                    {/* Specialization */}
                    <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
                      <h3 className="text-[13px] font-bold text-[#1D293D] dark:text-white mb-4">Specialization</h3>
                      <div className="flex flex-wrap gap-2">
                        {['Residential Interiors', 'Commercial Spaces', 'Turnkey Projects'].map(spec => {
                          const isSelected = selectedSpecializations.includes(spec);
                          return (
                            <span
                              key={spec}
                              onClick={() => setSelectedSpecializations(prev => isSelected ? prev.filter(s => s !== spec) : [...prev, spec])}
                              className={`px-3 py-1.5 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${isSelected ? 'bg-[#2B3C9B] text-white border border-[#2B3C9B]' : 'bg-[#F8F9FA] dark:bg-slate-800 text-[#4B566B] dark:text-slate-300 border border-[#E6E9ED] dark:border-slate-700 hover:border-[#2B3C9B]'}`}
                            >
                              {spec}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Rating */}
                    <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
                      <h3 className="text-[13px] font-bold text-[#1D293D] dark:text-white mb-4">Rating</h3>
                      <div className="flex flex-wrap gap-2">
                        {[5, 4, 3, 2, 1].map(stars => {
                          const isSelected = Number(rating) === stars;
                          return (
                            <button
                              key={stars}
                              onClick={() => setRating(isSelected ? '' : stars.toString())}
                              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-[12px] text-[13px] font-bold transition-colors ${isSelected ? 'bg-[#2B3C9B] text-white' : 'bg-[#F4F5F8] dark:bg-slate-800 text-[#1D293D] dark:text-white hover:bg-[#EAECEF]'}`}
                            >
                              <span>{stars}</span>
                              <div className="flex gap-0.5 text-[#0E9B00]">
                                {[...Array(stars)].map((_, i) => <FiStar key={i} className="fill-current" size={12} />)}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Price Range */}
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-[13px] font-bold text-[#1D293D] dark:text-white">Price Range</h3>
                        <span className="text-[11px] font-bold text-[#4B566B] dark:text-slate-300">
                          {minPrice >= 10000000 ? `₹${(minPrice / 10000000).toFixed(1)} Cr` : minPrice >= 100000 ? `₹${(minPrice / 100000).toFixed(1)} L` : minPrice > 0 ? `₹${(minPrice / 1000).toFixed(0)} K` : '₹0'} - {maxPrice >= 10000000 ? `₹${(maxPrice / 10000000).toFixed(1)} Cr` : maxPrice >= 100000 ? `₹${(maxPrice / 100000).toFixed(1)} L` : `₹${(maxPrice / 1000).toFixed(0)} K`}
                        </span>
                      </div>

                      {/* Range Slider */}
                      <div className="w-full relative py-2 mb-6">
                        <input
                          type="range"
                          min="0"
                          max="50000000"
                          step="100000"
                          value={minPrice}
                          onChange={(e) => setMinPrice(Math.min(Number(e.target.value), maxPrice - 100000))}
                          className="absolute w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-moz-range-thumb]:pointer-events-auto z-20 top-1/2 -translate-y-1/2 opacity-0"
                          style={{ cursor: 'pointer' }}
                        />
                        <input
                          type="range"
                          min="0"
                          max="50000000"
                          step="100000"
                          value={maxPrice}
                          onChange={(e) => setMaxPrice(Math.max(Number(e.target.value), minPrice + 100000))}
                          className="absolute w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-moz-range-thumb]:pointer-events-auto z-20 top-1/2 -translate-y-1/2 opacity-0"
                          style={{ cursor: 'pointer' }}
                        />
                        {/* Visual Track */}
                        <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-1 bg-[#E6E9ED] dark:bg-slate-700 rounded-full pointer-events-none z-10">
                          <div
                            className="absolute h-full bg-[#2B3C9B] rounded-full"
                            style={{ left: `${Math.max(0, Math.min(100, (minPrice / 50000000) * 100))}%`, right: `${100 - Math.max(0, Math.min(100, (maxPrice / 50000000) * 100))}%` }}
                          ></div>
                        </div>
                        {/* Thumbs */}
                        <div className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-[#2B3C9B] rounded-full shadow-sm pointer-events-none z-30" style={{ left: `calc(${Math.max(0, Math.min(100, (minPrice / 50000000) * 100))}% - 7px)` }}></div>
                        <div className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-[#2B3C9B] rounded-full shadow-sm pointer-events-none z-30" style={{ left: `calc(${Math.max(0, Math.min(100, (maxPrice / 50000000) * 100))}% - 7px)` }}></div>
                      </div>

                      {/* Manual Inputs */}
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#626A78] text-[11px] font-bold">₹</span>
                          <input
                            type="number"
                            min="0"
                            max="50000000"
                            value={minPrice}
                            onChange={(e) => setMinPrice(Math.min(Number(e.target.value), maxPrice))}
                            className="w-full pl-6 pr-2 py-2 bg-[#F8F9FA] dark:bg-slate-800 border border-[#E6E9ED] dark:border-slate-700 rounded-lg text-[11px] font-bold text-[#1D293D] dark:text-white focus:outline-none focus:border-[#2B3C9B]"
                            placeholder="Min"
                          />
                        </div>
                        <span className="text-[#626A78]">-</span>
                        <div className="relative flex-1">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#626A78] text-[11px] font-bold">₹</span>
                          <input
                            type="number"
                            min="0"
                            max="50000000"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(Math.max(Number(e.target.value), minPrice))}
                            className="w-full pl-6 pr-2 py-2 bg-[#F8F9FA] dark:bg-slate-800 border border-[#E6E9ED] dark:border-slate-700 rounded-lg text-[11px] font-bold text-[#1D293D] dark:text-white focus:outline-none focus:border-[#2B3C9B]"
                            placeholder="Max"
                          />
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Vendor Grid */}
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-6">
                    <p className="text-[14px] font-bold text-[#626A78]">{total} {total === 1 ? 'result' : 'results'}</p>
                    <div className="flex items-center gap-3">
                      <span className="text-[14px] text-[#626A78]">Sort by:</span>
                      <div className="relative border border-[#E6E9ED] rounded-[8px] bg-white dark:bg-slate-900">
                        <select className="appearance-none bg-transparent pl-4 pr-10 py-2 text-[14px] font-bold text-[#1D293D] dark:text-white focus:outline-none cursor-pointer w-full min-w-[140px]">
                          <option className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">Recommended</option>
                          <option className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">Highest Rated</option>
                        </select>
                        <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1D293D] dark:text-white pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {loading ? (
                    <div className="flex flex-wrap gap-[24px]">
                      {[...Array(4)].map((_, i) => <div key={i} className="w-[413px] h-[554px] bg-slate-200 dark:bg-slate-700 rounded-[20px] animate-pulse"></div>)}
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap gap-[24px] mb-10">
                        {displayVendors.map((vendor) => (
                          <div key={vendor._id} className="w-full sm:w-[413px] bg-white dark:bg-slate-900 rounded-[20px] p-[20px] border border-[#E6E9ED] dark:border-slate-800 shadow-[0px_6px_20px_rgba(11,32,71,0.08)] hover:shadow-lg transition-shadow flex flex-col gap-[12px] group relative shrink-0">

                            {/* Top Image */}
                            <div className="h-[220px] w-full bg-slate-200 dark:bg-slate-700 relative rounded-[12px] overflow-hidden shrink-0">
                              <img src={vendor.coverImage || vendor.banner || vendor.image || vendor.logo || `https://via.placeholder.com/600x400?text=${vendor.name}`} alt={vendor.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                              <div className="absolute top-3 left-3 bg-white px-3 py-1.5 rounded-full shadow-sm flex items-center">
                                <span className="text-[11px] font-bold text-[#1D293D] capitalize">{vendor.category?.replace(/_/g, ' ') || 'Interiors'}</span>
                              </div>
                              <button
                                onClick={(e) => toggleSave(vendor._id, e)}
                                className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${savedVendorIds.has(vendor._id) ? 'bg-white text-[#FF1F2A] shadow-md' : 'bg-slate-900/50 backdrop-blur-sm text-white hover:text-[#FF1F2A] hover:bg-white dark:hover:bg-slate-900'}`}
                              >
                                <FiHeart size={16} className={savedVendorIds.has(vendor._id) ? 'fill-[#FF1F2A]' : ''} />
                              </button>
                            </div>

                            {/* Bottom Info */}
                            <div className="flex-1 flex flex-col bg-white dark:bg-slate-900">
                              <div className="flex justify-between items-start mb-2">
                                <h3 className="text-[18px] font-bold text-[#1D293D] truncate pr-2">{vendor.name}</h3>
                              </div>

                              <div className="flex items-center gap-1.5 text-xs text-[#626A78] mb-3">
                                <FiStar className="text-[#FFB800] fill-[#FFB800]" size={14} />
                                <span className="font-bold text-[#1D293D]">{vendor.rating ? vendor.rating.toFixed(1) : '4.4'}</span>
                                <span>({vendor.reviewCount || 245} Reviews)</span>
                              </div>

                              <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#1D293D] mb-4 truncate">
                                <FiMapPin className="text-[#0E9B00] shrink-0" size={14} />
                                {vendor.address?.city || 'Madhapur, Hyderabad'}
                              </div>

                              <div className="flex gap-2 text-[11px] text-[#1D293D] font-bold mb-5 min-h-[24px]">
                                {vendor.isVerified && (
                                  <span className="pl-1.5 pr-3 py-1.5 bg-[#F0FDF4] rounded-full flex items-center gap-1.5">
                                    <div className="w-[18px] h-[18px] bg-[#1D293D] rounded-full flex items-center justify-center">
                                      <FiCheck className="text-[#0E9B00] w-3 h-3" strokeWidth={4} />
                                    </div>
                                    Verified Vendor
                                  </span>
                                )}
                                {true && (
                                  <span className="pl-1.5 pr-3 py-1.5 bg-[#F0FDF4] rounded-full flex items-center gap-1.5">
                                    <div className="w-[18px] h-[18px] bg-[#1D293D] rounded-full flex items-center justify-center">
                                      <FiCheck className="text-[#0E9B00] w-3 h-3" strokeWidth={4} />
                                    </div>
                                    {vendor.completedProjects || '120+' } Projects
                                  </span>
                                )}
                              </div>

                              <div className="mt-auto flex justify-between items-center pt-4 border-t border-dashed border-[#E6E9ED] dark:border-slate-800">
                                <div className="flex flex-col">
                                  <p className="text-[11px] text-[#626A78] font-bold">Starting</p>
                                  <p className="font-bold text-[#1D293D] text-[16px]">{vendor.price || (vendor.pricing?.startingPrice ? `₹${vendor.pricing.startingPrice}` : '₹3 Lakhs')}</p>
                                </div>
                                <Link href={`/vendors/${vendor._id}`} className="px-6 py-2 bg-white dark:bg-slate-900 border border-[#0E9B00] text-[#0E9B00] font-bold text-[12px] rounded-full hover:bg-[#ECFCE6] transition-colors">
                                  View Profile
                                </Link>
                              </div>
                            </div>

                          </div>
                        ))}
                      </div>

                      {/* Real Pagination Controls */}
                      {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-2 mt-8 mb-4">
                          <button
                            onClick={() => setPage(Math.max(1, page - 1))}
                            disabled={page === 1}
                            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00] disabled:opacity-50 disabled:cursor-not-allowed"
                          >&lt;</button>
                          {Array.from({ length: Math.max(1, Math.min(totalPages, 10)) }, (_, i) => (
                            <button
                              key={i}
                              onClick={() => setPage(i + 1)}
                              className={`w-10 h-10 rounded-lg text-sm font-bold flex items-center justify-center ${page === i + 1 ? 'bg-[#0E9B00] text-white border-[#0E9B00]' : 'border border-slate-200 dark:border-slate-800 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00]'}`}
                            >{i + 1}</button>
                          ))}
                          <button
                            onClick={() => setPage(Math.min(totalPages, page + 1))}
                            disabled={page >= totalPages}
                            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00] disabled:opacity-50 disabled:cursor-not-allowed"
                          >&gt;</button>
                        </div>
                      )}
                    </>
                  )}
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
