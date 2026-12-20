// ---- Cuatro armas nuevas: Estandarte (Templaria), Disco segador (Cazador), Orbe del vacío (Hereje), Ancla con cadena (Bárbaro).
// Cada jugador simula sus propios objetos (estandartes, discos, orbes); su posición viaja en la presencia (fo) para que los demás los vean.
Object.assign(ICONS, {
  w_estandarte:
    '<path fill="currentColor" d="M356.688 19.188c-6.83-.032-12.837.64-18.125 1.843-24.178 5.495-36.437 21.983-50.938 41.157-14.5 19.175-31.317 40.993-62.78 47.47C195.08 115.78 154.27 108.253 91.25 78.5c-10.013 44.88-33.406 128.62-60.906 178.656 60.093 28.5 97.245 34.926 121 30.875.01 0 .02.004.03 0 21.59-5.827 34.487-20.094 47.876-43.092 17.014-29.227 32.563-72.198 60.25-123.188l16.406 8.938c-16.69 30.735-28.802 58.617-40 82.937 8.552-6.512 18.633-11.77 31.063-14.594 27.71-6.296 65.053-.495 121.655 24.75-6.932-29.276-1.885-61.913 9.875-92.218 12.686-32.69 33.038-62.907 56.28-84.03-42.595-19.553-73.152-27.554-95.124-28.282-1.01-.033-1.993-.058-2.97-.063zm127.54 14.144c-.858-.025-1.752.062-2.664.266-4.378.977-8.94 4.424-12.084 11.097L289.53 497.31h23.61L490.972 49.368c3.475-10.153-.75-15.86-6.746-16.035z"/>',
  plantar:
    '<path fill="currentColor" d="M263.594 20.625c-13.394 0-25.824 7.217-35.47 20.188-9.644 12.97-15.968 31.547-15.968 52.25 0 20.702 6.324 39.248 15.97 52.218 9.644 12.972 22.074 20.19 35.468 20.19 13.393 0 25.855-7.218 35.5-20.19 9.645-12.97 15.97-31.516 15.97-52.218-.002-20.702-6.325-39.28-15.97-52.25-9.645-12.97-22.107-20.187-35.5-20.187zM153.188 25l-16.563 8.625 60.5 116.063c2.778-1.51 5.673-2.87 8.72-4.032-7.715-13.314-12.578-29.542-13.845-46.187L153.187 25zM374 25l-39.313 75.438c-1.316 15.668-5.802 31.003-12.843 43.78 3.2 1.052 6.26 2.264 9.187 3.657l59.564-114.25L374 25zM102.687 64.844l-13.874 12.53 84.124 93.19c3.88-4.996 8.217-9.51 13.063-13.44l-83.313-92.28zm321.844 0l-81.467 90.22c4.357 3.202 8.283 6.853 11.78 10.874.59.677 1.185 1.366 1.75 2.062l81.813-90.625-13.875-12.53zM63.064 117.688L53 133.438l103.875 66.406c2.283-5.967 4.938-11.697 7.97-17.063L63.062 117.688zm401.093 0l-98.875 63.25c3.01 5.416 5.56 11.208 7.72 17.25l101.22-64.75-10.064-15.75zm-153.28 42.78c-12.165 14.36-28.78 23.688-47.282 23.688-18.056 0-34.3-8.885-46.375-22.656-25.124 6.894-38.6 27.533-46.94 57.344-8.19 29.287-9.914 66.253-10.155 101.562h26l-3.5-67.72 18.688-.936 4.125 80 11.218 163.78h38V362.97h18.688v132.56h40.812l9.97-164.467 4.093-79.313 18.655.938-3.5 67.718h23.813c-.02-35.714-.425-73.276-7.844-102.812-4.032-16.05-10.072-29.544-18.625-39.375-7.528-8.652-16.887-14.755-29.845-17.75zM36.968 180.032l-5.314 17.907 116.28 34.532c1.187-6.24 2.613-12.345 4.25-18.25L36.97 180.03zm453.28 0l-112.688 33.44c1.485 5.964 2.715 12.113 3.72 18.405l114.28-33.938-5.312-17.906zM26.22 247.688v18.688h117.218c.54-6.298 1.224-12.532 2.062-18.688H26.22zm357.124 0c.645 6.16 1.106 12.402 1.47 18.688h116.155v-18.688H383.343zm-241.03 35.594L31.654 316.126l5.313 17.938 104.593-31.032c.148-6.562.41-13.16.75-19.75zm243.217.19c.185 6.568.27 13.104.314 19.624l104.406 30.97 5.313-17.94L385.53 283.47zm-244.186 40.686L53 380.656l10.063 15.72 89.562-57.282h-11.313v-9.344c0-1.844.026-3.733.032-5.594zm244.562.03v14.908h-11.312l89.562 57.28 10.063-15.718-88.314-56.47zm-208.97 14.908L88.814 436.72l13.876 12.53 85.562-94.78-1.063-15.376h-10.25zm165.44 0l-1.095 17.937 83.25 92.22 13.876-12.53-88.125-97.626h-7.905zm-152.5 39.156l-53.25 102.188 16.56 8.656 39.158-75.125-2.47-35.72zm149.843 4.594l-2.19 36.25 36.47 70 16.594-8.656-50.875-97.594z"/>',
  w_disco:
    '<path fill="currentColor" d="M440.375 17.094c7.244 33.827-9.717 62.662-30.344 72.656-40.512-39.534-95.873-63.906-156.874-63.906-124 0-224.72 100.72-224.72 224.72.002 12.353 1.016 24.464 2.94 36.28 5.123-22.73 11.156-44.567 17.843-65.72.002-.008-.004-.02 0-.03C63.49 121.188 149.265 44.53 253.155 44.53c54.75 0 104.47 21.3 141.344 56.064-1.904 7.596-4.423 15.604-7.47 23.875-32.876-33.995-78.9-55.19-129.842-55.19-86.62 0-159.115 61.164-176.657 142.595l3.75 7.78c10.117-16.993 20.68-33.225 31.532-48.936 27.73-49.41 80.598-82.75 141.375-82.75 48.77 0 92.437 21.46 122.125 55.468-3.45 7.78-7.26 15.637-11.406 23.468-24.99-34.106-65.29-56.312-110.72-56.312-60.896 0-112.65 39.874-130.56 94.875l.374 1.968c14.06-14.37 28.43-27.556 43-40 21.655-23.47 52.667-38.157 87.188-38.157 42.452 0 79.623 22.21 100.562 55.657-14.732 24.656-32.192 47.79-50.125 64.97l-18.938-14.626-11.406 14.814 23.158 17.875-46.72 60.405 14.782 11.438 46.75-60.407 23.188 17.906 11.406-14.812-20.938-16.156c11.89-21.11 35.404-29.97 46.125-14.844 74.936-51.748 179.996-131.883 65.345-234.406zM241.937 172.72l-46.75 60.436L172 215.25l-11.406 14.78 20.937 16.19c-11.89 21.11-35.402 29.968-46.124 14.843C60.472 312.81-44.59 392.945 70.062 495.469c-7.92-36.983 13.087-67.99 36.188-74.94 39.41 34.102 90.772 54.75 146.906 54.75 124 0 224.72-100.72 224.72-224.717 0-11.354-.84-22.503-2.47-33.407-5.543 24.092-12.11 47.15-19.375 69.5-17.035 96.65-101.29 169.938-202.874 169.938-51.942 0-99.347-19.163-135.562-50.813 2.672-9.376 6.182-19.278 10.406-29.436 32.822 33.565 78.604 54.406 129.188 54.406 82.997 0 153.034-56.144 174.187-132.47L426 287.095c-10.52 17.824-21.513 34.807-32.844 51.22-28.88 44.414-78.95 73.748-135.97 73.748-48.1 0-91.25-20.868-120.905-54.062 4.058-8.375 8.508-16.785 13.282-25.063 25.165 31.768 64.04 52.188 107.625 52.188 55.623 0 103.587-33.243 125.125-80.906L380.344 294c-12.463 13.042-25.167 25.128-38.063 36.53-21.528 22.162-51.676 35.908-85.092 35.908-40.265 0-75.76-19.976-97.188-50.563 13.052-20.2 27.723-38.827 42.78-53.25l18.97 14.656 11.406-14.81-23.187-17.908 46.75-60.406-14.783-11.437z"/>',
  rebote:
    '<path fill="currentColor" d="M19.842 17.184v61.42C29.59 124.187 54.08 177.31 96.35 234.948c-19.817-18.264-37.322-36.358-52.72-54.082 25.615 59.5 69.548 119.182 123.13 162.795 48.123 31.57 119.676 29.46 162.902-10.613 6.732-7.988 13.065-16.54 18.98-25.682-20.605 78.87-90.272 129.942-216.61 139.61 22.292 6.705 46.503 10.895 72.36 12.234-74.885 23.496-140.058 19.362-187.47-3.782v38.822h344.572c12.548-25.422 22.592-53.765 29.526-84.895 4.948-48.52-4.294-110.44-32.512-182.982 17.547 27.72 31.866 54.315 43.36 79.518-.008-16.152-.728-32.81-2.237-49.982-.084-5.56-.53-11.03-1.29-16.398-33.654-52.997-81.454-71.595-133.21-64.133 59.48-17.147 105.816-5.343 143.067 40.62 61.71 66.54 84.012 167.01 60.17 278.837h25.113V184.81c-31.772-28.644-73.986-47.578-126.732-52.068 32.298-9.65 61.865-13.936 88.188-13.43 4.774.09 9.442.34 14.002.74-29.598-8.21-60.133-11.63-90.846-11.398-12.44.095-24.907.807-37.354 2.024l.088.05c-47.7 10.48-91.986 38.815-126.73 88.68 6.15-25.89 14.357-48.62 24.226-68.144-29.95 7.29-55.854 24.91-73.71 48.888-12.354 53.054 9.742 114.704 56.314 126.26-16.457-8.185-27.838-25.188-27.838-44.73 0-27.46 22.46-49.918 49.92-49.918s49.92 22.46 49.92 49.918c0 17.3-8.92 32.61-22.385 41.576-38.712 29.777-80.068 19.58-109.082-19.545-31.807-42.892-33.913-88.063-8.812-146.24-13.99 18.068-25.763 39.423-34.736 64.257-2.735-95.686 31.315-157.842 82.412-184.546H19.842z"/>',
  w_vacio:
    '<path fill="currentColor" d="M19.188 17.5v152.063C66.86 258.63 151.98 320.656 248.28 341.092c7.287 2.303 15.034 3.563 23.064 3.563 6.747 0 13.288-.884 19.53-2.53-47.547 33.525-105.556 53.155-168.187 53.155-36.77 0-71.258-7.8-103.5-20.342v35.625c39.863 9.25 78.667 13.034 114.188 10.812 22.572-1.413 43.213-4.7 63.063-10.53-45.634 33.337-107.435 50.03-177.25 49.686v29.44c6.82.457 13.417.874 20.343.874 132.277 0 245.515-77.08 300.283-188.28.174-.357.357-.708.53-1.064.236-.48.463-.953.688-1.438-.046.417-.076.835-.124 1.25-7.255 62.57-34.964 122.59-82.937 170.563-7.697 7.696-15.647 14.944-23.94 21.594h104.595c28.33-57.514 37.687-120.485 29.125-180.72-3.284-23.093-8.64-45.25-16.938-67.188 53.172 71.838 78.54 160.38 71.47 247.907h73.374C492.68 363.235 416.173 252.043 305.406 199c-.273-.13-.538-.276-.812-.406-1.12-.54-2.227-1.045-3.375-1.53-.6-.278-1.183-.573-1.783-.845.102.086.21.16.313.25-4.324-1.73-8.834-3.08-13.5-4 61.317-7.77 125.604 3.935 183.25 37.218 8.896 5.135 17.562 10.86 25.656 16.78v-94.655c-22.682-5.175-45.22-7.668-68.125-7.97-66.77-.874-133.078 18.29-189.186 54.876-9.19 4.476-17.36 10.758-24.063 18.343 24.015-56.973 66.21-107.004 123.69-140.188 49.576-28.623 104.276-41.016 157.686-39V17.5h-118.78c-41.383 17.778-79.457 43.683-111.282 75.656 16.34-27.53 36.19-52.736 58.594-75.656h-42.032c-60.804 67.31-91.872 156.46-87 245.656-.093 1.544-.156 3.09-.156 4.656 0 14.815 4.25 28.65 11.563 40.407-47.44-37.913-83.766-90.83-100.625-153.75-12.45-46.46-12.248-92.975-2.657-136.97H19.188zm252.156 192.188c32.223 0 58.156 25.902 58.156 58.125 0 32.222-25.933 58.156-58.156 58.156-11.938 0-23.007-3.57-32.22-9.69 6.202 3.168 13.23 4.97 20.72 4.97 25.67 0 46.438-20.802 46.437-46.47.003-23.096-16.51-42.202-38.592-45.81 10.03 6.777 17 18.396 17 31.405 0 20.813-17.123 37.313-37.938 37.313-13.864 0-25.89-7.378-32.438-18.532-.72-3.67-1.125-7.457-1.125-11.344 0-32.223 25.934-58.125 58.157-58.125z"/>',
  colapso:
    '<path fill="currentColor" d="M393.5 19.53c-2.858-.01-5.743.193-8.656.626-31.08 4.62-52.53 33.582-47.906 64.688 4.623 31.106 33.576 52.588 64.656 47.97 2.053-.307 4.066-.74 6.03-1.25 9.68 23.89 14.992 46.253 16.657 66.967-12.318 4.327-20.24 16.91-18.25 30.314 1.366 9.18 7.072 16.623 14.72 20.594-3.375 14.428-8.705 27.7-15.594 39.75-9.627 16.838-22.426 31.345-37.375 43.187 13.33-22.265 19.333-49.11 15.22-76.78-4.372-29.416-19.408-54.588-40.594-72.22-33.633-35.776-80.33-58.405-130.312-58.22-45.336.17-92.873 19.486-134.625 63.376-7.308-3.943-15.91-5.657-24.75-4.343-21.767 3.236-36.77 23.528-33.532 45.313 3.238 21.785 23.483 36.83 45.25 33.594 21.766-3.236 36.8-23.528 33.562-45.313-.93-6.26-3.28-11.97-6.656-16.843 38.472-40.475 80.822-56.944 120.844-57.093 21.038-.08 41.558 4.455 60.562 12.687-1.344-.05-2.678-.087-4.03-.093-5.835-.024-11.742.398-17.69 1.282-16.537 2.457-31.73 8.308-45 16.718-38.298 20.656-69.638 53.2-86.686 93.312-14.32 33.692-18.302 72.74-8 113.813-16.41 6.933-28.73 22.277-30.906 41.25-3.215 28.02 16.88 53.32 44.874 56.53 27.996 3.213 53.317-16.886 56.532-44.906 3.215-28.017-16.88-53.35-44.875-56.562-2.508-.288-4.99-.357-7.44-.28-9.626-37.47-5.866-72.288 7-102.564 5.206-12.245 11.944-23.753 19.94-34.342-4.43 15.467-5.71 32.107-3.19 49.062.354 2.373.794 4.715 1.282 7.03 7.884 58.165 40.39 112.06 91.97 141.658 45.803 26.28 106.342 32.7 175.75 6.75 8.357 11.38 22.54 17.875 37.468 15.656 21.484-3.194 36.32-23.216 33.125-44.72-3.196-21.5-23.203-36.35-44.688-33.155-21.484 3.192-36.32 23.215-33.125 44.717.015.096.048.187.063.282-64.737 24.18-118.595 17.612-159.313-5.75-23.945-13.74-43.422-33.523-57.625-56.783 23.992 18.134 54.95 26.988 87.032 22.22 8.252-1.228 16.172-3.316 23.686-6.126 46.562-11.748 88.206-40.568 112.5-83.06 8.058-14.095 14.142-29.657 17.844-46.5 14.273-3.006 23.925-16.652 21.75-31.282-1.56-10.494-8.8-18.77-18.125-22.125-1.686-23.377-7.498-48.395-18.156-74.657 17.774-11.842 28.13-33.24 24.78-55.78-4.19-28.19-28.373-48.48-56-48.595zM268.437 185.47l12.063 54 46.625-29.564-29.375 46.313 53.594 12.03-53.875 12.063 29.686 46.75-46.687-29.625-12.033 53.75-12-53.594-46.468 29.5 29.655-46.78-54-12.064 53.72-12.03-29.376-46.314 46.436 29.438 12.03-53.875zm-.156 71.28c-6.89 0-12.25 5.39-12.25 12.28 0 6.894 5.36 12.283 12.25 12.283 6.892 0 12.283-5.39 12.283-12.282 0-6.89-5.39-12.28-12.282-12.28z"/>',
  w_ancla:
    '<path fill="currentColor" d="M90.53 23c-18.345 0-36.688 7.002-50.686 21-27.996 27.996-27.994 73.38 0 101.375 21.776 21.776 54.08 26.603 80.53 14.5l53.69 53.688c-21.425 19.696-44 38.257-67.44 55.937l30.126 30.125c18.734-22.545 37.953-44.474 57.844-65.53l169.594 169.593c-51.845 40.444-120.866 53.838-192.813 42.562L173 424.906 72.47 404.47l95.405 88.405 1.97-26c86.593 36.97 177.603 34.61 241.343-11.75l63.062 21.313-21.47-63.594c44.61-63.62 46.408-153.412 9.908-238.875l26.03-1.97-88.406-95.375 20.438 100.53 21.344-1.624c11.278 71.983-2.168 141.017-42.656 192.876l-169.782-169.75c21.075-20.34 42.93-39.665 65.78-57.72l-30.123-30.124c-17.015 24.154-35.673 46.66-55.688 67.813l-53.97-53.97C167.834 98.183 163.032 65.814 141.22 44c-14-13.998-32.343-21-50.69-21zm0 27.03c11.434.002 22.872 4.34 31.595 13.064 17.447 17.447 17.446 45.742 0 63.187-17.446 17.447-45.71 17.447-63.156 0-17.447-17.444-17.448-45.74 0-63.186C67.69 54.37 79.097 50.03 90.53 50.03z"/>',
  garfio:
    '<path fill="currentColor" d="M19.125 18.656v6.032l54.438 53.906h.03v.03c2.217 2.217 3.63 2.42 6.063 2.032 2.434-.39 5.708-2.133 8.28-4.75 2.575-2.617 4.295-5.977 4.69-8.5.393-2.522.15-3.913-1.876-5.937L47.97 18.655H19.124zM82.47 26.72l21.5 21.53c4.92 4.92 7.263 11.428 7.405 17.594 6.714.273 13.716 3.122 19.22 8.625l17.468 17.468c.34-6.957-1.773-13.648-7.25-19.126l-36.782-36.78c-6.475-6.477-13.824-9.254-21.218-9.313-.113-.002-.23-.002-.343 0zm-42.907 44.5c.058 7.362 2.678 14.552 8.718 20.593l36.782 36.78c5.65 5.652 12.415 7.837 19.376 7.5l-17.72-17.718c-5.363-5.364-8.03-12.332-8.28-18.97-6.285-.08-12.954-2.5-18-7.53l-.032-.03-20.843-20.626zm70.968 13.25c-.31.01-.615.026-.936.06-2.572.284-5.678 1.858-8.125 4.407-2.45 2.55-4.063 5.91-4.345 8.688-.282 2.778.198 4.917 2.813 7.53l76.187 76.19c2.197 2.196 3.592 2.374 6.063 1.968 2.47-.407 5.784-2.178 8.406-4.844 2.62-2.667 4.4-6.098 4.812-8.657.412-2.56.16-3.933-1.844-5.938l-76.187-76.188c-2.667-2.666-4.665-3.29-6.844-3.218zm73.907 43.843l22.344 22.343c4.72 4.72 7.05 10.902 7.345 16.844 6.355.545 12.876 3.377 18.063 8.563l17.468 17.468c.34-6.953-1.772-13.646-7.25-19.124l-36.78-36.78c-6.46-6.46-13.816-9.24-21.19-9.314zm-43.28 44.468c.06 7.362 2.678 14.555 8.718 20.595l36.75 36.78c5.658 5.66 12.433 7.843 19.406 7.5l-17.718-17.718v-.03c-5.076-5.085-7.768-11.573-8.25-17.876-6.042-.275-12.34-2.682-17.156-7.5l-21.75-21.75zm70.937 13.282c-.312.01-.616.028-.938.063-2.572.283-5.677 1.857-8.125 4.406-2.446 2.55-4.03 5.88-4.31 8.657-.284 2.778.166 4.918 2.78 7.532l76.188 76.186c2.196 2.197 3.59 2.407 6.062 2 2.47-.407 5.816-2.177 8.438-4.844 2.62-2.666 4.37-6.097 4.78-8.656.412-2.56.193-3.933-1.812-5.937l-76.187-76.19c-2.668-2.666-4.692-3.29-6.876-3.218zm71.03 29.97c-3.313.05-6.626.415-9.905 1.062l35.124 35.156c6.147 6.147 8.275 14.778 7.094 22.125-1.182 7.347-4.958 13.717-9.938 18.78-4.98 5.066-11.316 8.97-18.72 10.19-7.4 1.218-16.1-1.008-22.31-7.22l-35.845-35.844c-4.095 17.737.565 36.847 14.094 50.376 11.374 11.376 26.703 16.47 41.843 15.375l.062.22c.365-.11.75-.205 1.125-.313 4.49-.42 8.953-1.393 13.28-2.906 30.926-4.998 78.05-2.65 108.783 13.25 37.49 19.398 53.545 58.738 35.843 87.845-17.13 28.168-59.12 36.55-96.25 12.53l26.688-12.155-68.938-31.156 9.125 22.03 23.095 69.407 111.53-5.31 7.97-28.314 27.875-7.97 5.75-111.53-154.313-50.937c3.607-17.396-1.155-35.938-14.375-49.158-10.587-10.587-24.592-15.75-38.687-15.53z"/>',
});
Object.assign(ALTD, {
  plantar:
    "Estandarte: lo clavas 10 s, cura al grupo dentro de su círculo y frena a los enemigos",
  rebote:
    "Disco rebotador: rebota entre 3 enemigos y vuelve; con Doble cuerda, un disco más por nivel",
  garfio:
    "Ancla: mantén para cargar y suelta; cuanto más cargues, más lejos (hasta 20 m). Si da a un enemigo, te lleva hasta él y caes aturdiendo",
});
const ALTI = {
  plantar: "plantar",
  rebote: "rebote",
  garfio: "garfio",
  tajo: "tajo",
  batazo: "batazo",
};
const GEODA_ICON =
  '<path fill="currentColor" d="M253 18 80 112 31 294l136 174 200 3 114-174-54-185zm-7 80 87 68-76 21-74-48zm-129 43 94 60-25 101-96-41zm267 8 23 107-99 47-27-99zm-181 182 88-38 87 37-54 70-89-1zm-68 31 49 17 10 54-63-78zm239-2 48-23-54 85-10-49z"/>';
Object.assign(ICONS, { geoda: GEODA_ICON, w_geoda: GEODA_ICON });
ALTI.canalroca = "geoda";
ALTD.canalroca =
  "Canalización pétrea: te recubre de roca durante 1,2 s y regenera maná; después, las piedras te protegen durante 10 s mientras se desvanecen. Al terminar la canalización, daña y aparta a los enemigos cercanos. Recarga: 15 s (22 de maná)";
const ROCK_C = 0x9b8a70,
  ROCK_MAT = new THREE.MeshStandardMaterial({
    color: 0x91877a,
    roughness: 0.96,
    flatShading: true,
  });
let ROCK_GEO = new THREE.DodecahedronGeometry(0.17, 0),
  ROCK_MODEL_GEO = null;
function parseRockOBJ(src) {
  const verts = [],
    uvs = [],
    positions = [],
    texcoords = [];
  for (const line of src.split(/\r?\n/)) {
    const a = line.trim().split(/\s+/);
    if (a[0] === "v") verts.push(a.slice(1, 4).map(Number));
    else if (a[0] === "vt") uvs.push(a.slice(1, 3).map(Number));
    else if (a[0] === "f") {
      const face = a.slice(1).map((token) => {
        const q = token.split("/"),
          vi = Number(q[0]),
          ti = q[1] ? Number(q[1]) : 0;
        return [
          verts[vi < 0 ? verts.length + vi : vi - 1],
          uvs[ti < 0 ? uvs.length + ti : ti - 1] || [0, 0],
        ];
      });
      for (let i = 1; i < face.length - 1; i++)
        for (const [v, uv] of [face[0], face[i], face[i + 1]]) {
          if (!v)
            throw new Error("Índice de vértice no válido en el modelo de roca");
          positions.push(...v);
          texcoords.push(...uv);
        }
    }
  }
  if (!positions.length) throw new Error("El modelo de roca no contiene caras");
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(texcoords, 2));
  geo.computeVertexNormals();
  return geo;
}
function setRockModel(geo) {
  geo.computeBoundingSphere();
  ROCK_MODEL_GEO = geo;
  ROCK_GEO = geo.clone();
  ROCK_GEO.scale(0.17, 0.17, 0.17);
  for (const m of VM.rocks || []) {
    m.geometry = geo;
    m.material = ROCK_MAT;
  }
  for (const m of VM.armorRocks || []) {
    m.geometry = geo;
    m.material = ROCK_MAT;
  }
  if (VM.core) {
    VM.core.geometry = geo;
    VM.core.material = ROCK_MAT;
  }
  for (const p of G.projs || [])
    if (p.k === "geoda" && p.m) {
      p.m.geometry = ROCK_GEO;
      p.m.material = ROCK_MAT;
    }
}
fetch("quaternius_rock.txt")
  .then((r) => {
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.text();
  })
  .then(parseRockOBJ)
  .then(setRockModel)
  .catch((e) =>
    console.error("No se pudo cargar el modelo CC0 de Quaternius (Rock_1):", e),
  );
new THREE.TextureLoader().load(
  "quaternius_rocks.png",
  (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    ROCK_MAT.map = t;
    ROCK_MAT.needsUpdate = true;
  },
  undefined,
  (e) =>
    console.error("No se pudo cargar la textura CC0 de Quaternius (Rocks):", e),
);
HOLD.geoda = { r: ST.vara, s: 0.55, h: 0, gy: 0 };
ATKC.geoda = "throw"; // sin esto, el compañero que lleva el Núcleo pétreo rompía el dibujo de los demás
CGEO.geoda = (g) => g.sph(0.075, ROCK_C);
Object.assign(PK, { geoda: { c: ROCK_C, g: 0.42, sp: 1 } });
WMODEL.geoda = (g) => g.sph(0.09, ROCK_C);
function geodaAlt(W, wd) {
  if (
    P.altCd > 0 ||
    P.swap > 0 ||
    P.rockCharge ||
    P.atk ||
    VM.coreWasThrow ||
    (VM.coreReturnT !== null && VM.coreReturnT < 1)
  )
    return;
  const cost = 22;
  if (P.mp < cost) {
    sfx("no");
    P.tired = G.time;
    P.altCd = 0.3;
    return;
  }
  P.mp -= cost;
  P.altCd = (wd.altCd || 8) * (S.cdr || 1);
  P.an++;
  P.rockCharge = { t: 0, dur: 1.2, fx: 0, W };
  P.atk = { t: 0, dur: 1.2, hd: 9, done: true, alt: 1 };
  sfx("stoneRise");
  msg("Canalización pétrea", "#c9b894");
}
function rockBurst(x, z) {
  ringFx(x, z, 5.5, ROCK_C);
  burst(x, 0.18, z, 42, ROCK_C, 7, 0.14, 0.75, 12, 1);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    part(
      x,
      0.15,
      z,
      Math.cos(a) * 5,
      1.1 + Math.random() * 1.8,
      Math.sin(a) * 5,
      i % 3 ? ROCK_C : 0xb9a98b,
      0.16 + Math.random() * 0.1,
      0.5,
      8,
      1,
    );
  }
}
function tickGeoda(dt) {
  if (P && P.rockArmor) {
    if (P.down || (P.rockArmor.t -= dt) <= 0) P.rockArmor = null;
  }
  const q = P && P.rockCharge;
  if (!q) return;
  if (P.down || P.w[P.cur].b !== "geoda") {
    P.rockCharge = null;
    return;
  }
  q.t += dt;
  q.fx += dt;
  P.mp = Math.min(S.mp, P.mp + 10 * dt);
  while (q.fx >= 0.09) {
    q.fx -= 0.09;
    const a = Math.random() * TAU,
      r = 0.28 + Math.random() * 0.3;
    part(
      P.x + Math.cos(a) * r,
      PW() + 0.45 + Math.random() * 1.05,
      P.z + Math.sin(a) * r,
      Math.cos(a) * 1.1,
      0.8 + Math.random() * 1.2,
      Math.sin(a) * 1.1,
      Math.random() < 0.25 ? 0xb9a98b : ROCK_C,
      0.11 + Math.random() * 0.08,
      0.55,
      7,
      1,
    );
  }
  if (q.t < q.dur) return;
  P.rockCharge = null;
  P.rockArmor = { t: 10, dur: 10 };
  rockBurst(P.x, P.z);
  sfx("heavy");
  G.shake = Math.max(G.shake, 0.55);
  for (const e of [...G.en.values()])
    if (e.st !== ST_SPAWN && dist(e, P) < 5.5 + ET[e.t].r * e.sc)
      strike(e, wDmg(q.W) * 1.45, q.W, 22, true);
  Net.emit("ab", 10, +P.x.toFixed(1), +P.z.toFixed(1));
}
{
  const ap0 = addProj;
  addProj = function (p) {
    ap0(p);
    if (p.k !== "geoda") return;
    const q = G.projs[G.projs.length - 1];
    if (!q) return;
    scene.remove(q.m);
    q.m = new THREE.Mesh(ROCK_GEO, ROCK_MAT);
    q.m.scale.setScalar(0.82 + Math.random() * 0.36);
    q.m.position.set(q.x, q.y, q.z);
    q.m.lookAt(q.x + q.vx, q.y + q.vy, q.z + q.vz);
    scene.add(q.m);
  };
  const atk0 = attack;
  attack = function (W, wd) {
    if (
      W.b === "geoda" &&
      (P.atk ||
        VM.coreWasThrow ||
        (VM.coreReturnT !== null && VM.coreReturnT < 1))
    )
      return;
    return atk0(W, wd);
  };
  const aa0 = altAtk;
  altAtk = function (W, wd) {
    if (wd.alt === "canalroca") return geodaAlt(W, wd);
    return aa0(W, wd);
  };
  const tp0 = tickPlayer;
  tickPlayer = function (dt) {
    tp0(dt);
    tickGeoda(dt);
  };
  const hb0 = hotbar;
  hotbar = function (W, W0, W2) {
    const r = hb0(W, W0, W2);
    if (W0.alt === "canalroca" && r[1]) {
      r[1].off = P.mp < 22;
      r[1].k = P.rockCharge
        ? clamp(P.rockCharge.t / P.rockCharge.dur, 0, 1)
        : clamp(P.altCd / (W0.altCd || 8), 0, 1);
    }
    return r;
  };
  const ne0 = Net.onEv;
  Net.onEv = function (from, t, a) {
    if (
      t === "ab" &&
      a &&
      +a[0] === 10 &&
      G.mode === "play" &&
      from !== Net.me &&
      +(Net.peers.get(from) || { p: {} }).p.fl === G.floor
    ) {
      const x = num(a[1], -9999, 9999),
        z = num(a[2], -9999, 9999);
      rockBurst(x, z);
      sfx("heavy", Math.hypot(x - P.x, z - P.z));
      return;
    }
    return ne0.apply(this, arguments);
  };
}
Object.assign(ICONS, {
  tajo: '<path fill="currentColor" d="M156.777 16.248l21.832 149.004-83.165-78.248 40.946 125.732-74.765-6.927 39.33 68.112h71.87l-11.512-38.73 28.125 15.234 1.17-49.223 44.537 51.568 14.064-78.52 17.58 60.94 57.425-39.846-17.58 58.597 55.082-22.266-30.912 42.248h80.834l37.17-63.13-51.26 6.845 20.565-85.008-70.873 48.905L395.61 69.693l-95.25 51.473-12.266-100.908-51.576 104.803-32.53-87.51-18.517 18.18-28.693-39.482zm57.23 259.61l-48.064 34.892 20.48 27.527L59.384 355l8.42 66.527-.506 2.99-48.087 20.126V491.7h34.42l47.1-46.206-18.678-74.63 46.343-6.1 3.358 54.933 1.685.75 39.685 32.815-18.117 38.437h54.185L215 432.284l-65.352-26.19-2.673-43.777 73.43-9.666-28.182-37.886 53.593-38.91h-31.81zm60.124 0l49.722 58.437-74.63 35.61-4.355.222 52.588 62.935L266.69 491.7h72.033l-2.315-73.403L282.78 374.6l58.706-28.014 73.418 17.262-45.13 72.213 41.003 55.112.19.527h69.838l-78.51-55.122 14.45-35.62 77.86 30.75v-34.606l-68.937-15.215 18.912-30.26-101.807-23.934-44.103-51.836h-24.54z"/>',
  batazo:
    '<path fill="currentColor" d="M429.725 54.54c-3.023.094-5.838 1.16-8.16 3.48l-.055.056-.057.055s-115.29 111.285-169.37 169.364c-28.277 30.37-56.8 65.693-88.448 102.922l17.726 17.73c37.02-31.78 72.285-60.387 103.388-88.236 58.86-52.703 169.174-169.187 169.174-169.187l.084-.09.088-.088c11.49-11.49-7.83-35.118-23.063-35.988-.438-.025-.874-.032-1.305-.018zM151.89 344.13c-17.598 20.413-36.214 41.272-56.33 62.114l10.327 10.248c20.79-20.14 41.52-38.848 61.828-56.54l-15.824-15.823zm-80.21 63.776l-9.9 9.9 32.652 32.4 9.9-9.9-32.652-32.4z"/>',
});
Object.assign(ALTD, {
  tajo: "Tajo sísmico: una grieta en línea recta que daña a todos en su camino",
  batazo: "Batazo: lanza volando y aturde a los que tienes delante",
});
G.flags = [];
G.discs = [];
G.voids = [];
const RFO = new Map();
const BAN_T = 10,
  BAN_R = 5,
  DISC_OUT = 0.5,
  DISC_SP = 24,
  VOID_T = 2.2,
  VOID_R = 4.5;
const worldMat = () =>
  new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.75,
    metalness: 0.2,
  });
// daño propio con empuje hacia donde se quiera (el host aplica; los demás lo piden por red)
function hitTo(e, dmg, kx, kz, fl, quiet) {
  if (!e || e.gone || e.st === ST_SPAWN) return;
  dmg *= S.dmg * (0.92 + Math.random() * 0.16);
  e.flash = 1;
  if (!quiet) {
    G.floats.push({
      x: e.x + (Math.random() - 0.5) * 0.5,
      y: T_h(e) * 0.85,
      z: e.z,
      t: 0,
      s: Math.round(dmg),
      c: "#f2e8d0",
    });
    if (G.floats.length > 40) G.floats.shift();
  }
  const a = [e.id, +dmg.toFixed(1), +kx.toFixed(1), +kz.toFixed(1), fl | 0];
  if (isHost()) hostHit(...a);
  else Net.emit("h", ...a);
}
const foes = (x, z, r) =>
  [...G.en.values()].filter(
    (e) =>
      e.st !== ST_SPAWN &&
      !e.gone &&
      Math.hypot(e.x - x, e.z - z) < r + ET[e.t].r * e.sc,
  );
const free3 = (m) => {
  scene.remove(m);
  m.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
  });
};

// ---------- Estandarte de la Vigilia
function flagMesh(x, z) {
  const g = new THREE.Group(),
    m = new THREE.Mesh(bannerGeo(new Geo()).build(), worldMat());
  m.scale.setScalar(1.25);
  m.position.y = 0.85;
  g.add(m);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(BAN_R - 0.12, BAN_R, 48),
    new THREE.MeshBasicMaterial({
      color: 0xffd27a,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  ring.rotation.x = -R90;
  ring.position.y = 0.04;
  g.add(ring);
  g.position.set(x, 0, z);
  scene.add(g);
  return g;
}
function plantFlag(W, wd) {
  if (P.st < stC(26)) {
    sfx("no");
    P.tired = G.time;
    P.altCd = 0.3;
    return;
  }
  P.st -= stC(26);
  P.stDelay = 0.6;
  P.altCd = (wd.altCd || 18) * (S.cdr || 1);
  P.an++;
  P.atk = { t: 0, dur: 0.45, hd: 9, done: true, alt: 0 };
  const f = fwd(),
    l = Math.hypot(f[0], f[2]) || 1,
    x = P.x + (f[0] / l) * 1.4,
    z = P.z + (f[2] / l) * 1.4;
  for (const o of G.flags) free3(o.m);
  G.flags = [];
  G.flags.push({
    x,
    z,
    t: G.time + BAN_T,
    tick: 0,
    m: flagMesh(x, z),
    pw: 1 + 0.03 * ((W.lvl || 1) - 1),
  });
  sfx("altar");
  sfx("slam");
  G.shake = Math.max(G.shake, 0.3);
  burst(x, 0.2, z, 30, 0xffd27a, 3, 0.1, 0.7, 4);
  novaFx(x, z, BAN_R, 1, 1);
}
function tickFlags(dt) {
  for (let i = G.flags.length - 1; i >= 0; i--) {
    const b = G.flags[i];
    if (G.time > b.t || G.mode !== "play") {
      burst(b.x, 1, b.z, 20, 0xffd27a, 2, 0.08, 0.5);
      free3(b.m);
      G.flags.splice(i, 1);
      continue;
    }
    b.m.children[0].rotation.y = Math.sin(G.time * 1.5) * 0.12;
    if (Math.random() < dt * 20) {
      const a = Math.random() * TAU,
        r = Math.random() * BAN_R;
      part(
        b.x + Math.sin(a) * r,
        0.1,
        b.z + Math.cos(a) * r,
        0,
        1.2,
        0,
        0xffd27a,
        0.08,
        0.7,
      );
    }
    b.tick -= dt;
    if (b.tick > 0) continue;
    b.tick = 1;
    // cada segundo: cura un 3 % de la vida a quien esté dentro (tú y tus compañeros) y frena a los enemigos
    if (!P.down && Math.hypot(P.x - b.x, P.z - b.z) < BAN_R) {
      P.hp = Math.min(S.hp, P.hp + S.hp * 0.03 * b.pw * S.heal);
      healFx(P.x, P.y, P.z);
    }
    for (const [id, a] of G.allies)
      if (!a.down && Math.hypot(a.x - b.x, a.z - b.z) < BAN_R) {
        Net.emit("hl", id, Math.round(30 * b.pw));
        healFx(a.x, a.y, a.z);
      }
    for (const e of foes(b.x, b.z, BAN_R)) hitTo(e, 0.5, 0, 0, 2, true);
  }
}

// ---------- Disco segador
function discMesh() {
  const m = new THREE.Mesh(chakramGeo(new Geo()).build(), worldMat());
  m.geometry.translate(0, -0.16, 0);
  m.scale.setScalar(1.6);
  scene.add(m);
  return m;
}
function throwDisc(W, wd, pw, rb, yo, alt) {
  P.yaw += yo || 0;
  const f = fwd();
  P.yaw -= yo || 0;
  const c = Math.cos(P.yaw),
    s = Math.sin(P.yaw),
    v =
      DISC_SP *
      (S.fast ||
        1); /* más velocidad de ataque: el disco vuela más rápido y vuelve antes */
  const d = {
    x: P.x + f[0] * 0.6 + c * 0.2,
    y: PW() + 1.35 + f[1] * 0.6,
    z: P.z + f[2] * 0.6 - s * 0.2,
    vx: f[0] * v,
    vy: f[1] * v,
    vz: f[2] * v,
    sp: v,
    out: DISC_OUT / (S.fast || 1),
    back: false,
    hit: new Set(),
    W,
    dmg: wDmg(W) * pw,
    rb: rb || 0,
    m: discMesh(),
    spin: 0,
    life: 4,
    alt: !!alt,
  };
  G.discs.push(d);
  sfx(wd.snd || "throw");
  P.atk = { t: 0, dur: 0.35, hd: 9, done: true, alt: P.an % 2 };
}
function discAtk(W, wd, pw) {
  throwDisc(W, wd, pw, 0);
}
// Tormenta de discos: tres discos en abanico que rebotan entre enemigos y vuelven; no bloquean el disco normal
function discAlt(W, wd) {
  if (P.st < stC(30)) {
    sfx("no");
    P.tired = G.time;
    P.altCd = 0.3;
    return;
  }
  P.st -= stC(30);
  P.stDelay = 0.6;
  P.altCd = ((wd.altCd || 5) * (S.cdr || 1)) / (S.fast || 1);
  P.an++;
  const n = 1 + (S.salva || 0);
  for (let i = 0; i < n; i++)
    throwDisc(W, wd, 1.3, 3, (i - (n - 1) / 2) * 0.22, true);
  sfx("throw");
}
function tickDiscs(dt) {
  for (let i = G.discs.length - 1; i >= 0; i--) {
    const d = G.discs[i];
    d.life -= dt;
    d.spin += dt * 24;
    if (d.back || d.out <= 0) {
      if (!d.back) {
        d.back = true;
        d.hit.clear();
      }
      const dx = P.x - d.x,
        dy = PW() + 1.3 - d.y,
        dz = P.z - d.z,
        l = Math.hypot(dx, dy, dz) || 1,
        v = (d.sp || DISC_SP) * 1.1;
      d.vx = (dx / l) * v;
      d.vy = (dy / l) * v;
      d.vz = (dz / l) * v;
      if (l < 1.1 || d.life <= 0) {
        free3(d.m);
        G.discs.splice(i, 1);
        sfx("pick");
        continue;
      }
    } else d.out -= dt;
    const n = Math.max(1, Math.ceil((Math.hypot(d.vx, d.vz) * dt) / 0.4));
    if (d.bnc0 && !d.back) d.vy -= 16 * dt; /* tras botar cae un poco */
    for (let q = 0; q < n; q++) {
      d.x += (d.vx * dt) / n;
      d.y += (d.vy * dt) / n;
      d.z += (d.vz * dt) / n;
      if (d.y < 0.22) {
        d.y = 0.22;
        if (!d.back) {
          d.vy = Math.abs(d.vy) * 0.3 + 3.2;
          d.vx *= 0.85;
          d.vz *= 0.85;
          d.out = Math.min(d.out, d.bnc0 ? 0.05 : 0.28);
          d.bnc0 = 1;
          sfx("block", dist(d, P) + 3);
          burst(d.x, 0.15, d.z, 8, 0xffe0a0, 2.2, 0.05, 0.3, 4);
        } else d.vy = Math.max(d.vy, 0);
      } /* contra el suelo: bote corto hacia delante y vuelve */
      if (!d.back && G.F.cellAt(d.x, d.z) === -1) {
        d.back = true;
        d.hit.clear();
        sfx("block", dist(d, P));
        burst(d.x, d.y, d.z, 8, 0xffe0a0, 2, 0.05, 0.3, 4);
        break;
      } /* rebota en la pared y vuelve */
      for (const e of G.en.values()) {
        if (e.st === ST_SPAWN || d.hit.has(e.id)) continue;
        if (
          Math.hypot(d.x - e.x, d.z - e.z) < ET[e.t].r * e.sc + 0.45 &&
          d.y < T_h(e) + 0.2
        ) {
          d.hit.add(e.id);
          strike(e, d.dmg, d.W, 3);
          if (d.rb > 0) {
            d.rb--;
            const nx = foes(e.x, e.z, 9)
              .filter((o) => !d.hit.has(o.id))
              .sort(
                (a, b) =>
                  Math.hypot(a.x - e.x, a.z - e.z) -
                  Math.hypot(b.x - e.x, b.z - e.z),
              )[0];
            if (nx) {
              const dx = nx.x - d.x,
                dy = T_h(nx) * 0.6 - d.y,
                dz = nx.z - d.z,
                l = Math.hypot(dx, dy, dz) || 1,
                sv = d.sp || DISC_SP;
              d.vx = (dx / l) * sv;
              d.vy = (dy / l) * sv;
              d.vz = (dz / l) * sv;
              d.out = 1;
            } else {
              d.rb = 0;
              d.back = true;
              d.hit.clear();
            }
          }
        }
      }
    }
    d.m.position.set(d.x, d.y, d.z);
    d.m.rotation.set(R90 * 0.9, d.spin, 0);
    if (Math.random() < dt * 40)
      part(d.x, d.y, d.z, 0, 0, 0, 0xc8e8ff, 0.06, 0.18);
  }
}

// ---------- Orbe del vacío
function voidMesh() {
  const g = new THREE.Group(),
    c = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.32, 2),
      new THREE.MeshBasicMaterial({ color: 0x07020c }),
    ),
    r = new THREE.Mesh(
      new THREE.TorusGeometry(0.5, 0.04, 6, 32),
      new THREE.MeshBasicMaterial({
        color: 0xb070ff,
        transparent: true,
        opacity: 0.8,
      }),
    ),
    r2 = r.clone();
  r2.rotation.x = R90;
  g.add(c, r, r2);
  scene.add(g);
  return g;
}
function voidAtk(W, wd, pw) {
  const f = fwd(),
    o = {
      x: P.x + f[0] * 0.8,
      y: PW() + 1.45 + f[1] * 0.8,
      z: P.z + f[2] * 0.8,
      vx: f[0] * 8,
      vy: f[1] * 8,
      vz: f[2] * 8,
      t: VOID_T,
      tick: 0.1,
      dmg: wDmg(W) * pw,
      m: voidMesh(),
    };
  G.voids.push(o);
  sfx(wd.snd || "dark");
  flashL(o.x, o.y, o.z, wd.hand || 0x9a40ff, 18);
  P.atk = { t: 0, dur: 0.35, hd: 9, done: true, alt: P.an % 2 };
}
function implode(o, k) {
  sfx("boom", dist(o, P) + 4);
  flashL(o.x, o.y, o.z, 0x9a40ff, 30);
  novaFx(o.x, o.z, 3.8, 2, 1);
  burst(o.x, o.y, o.z, 40, 0xb070ff, 5, 0.14, 0.6, 1);
  G.shake = Math.max(G.shake, clamp(0.6 - dist(o, P) * 0.03, 0, 0.5));
  for (const e of foes(o.x, o.z, 3.8)) {
    const dx = o.x - e.x,
      dz = o.z - e.z,
      l = Math.hypot(dx, dz) || 1;
    hitTo(e, o.dmg * k, (dx / l) * 4, (dz / l) * 4, 4);
  }
  free3(o.m);
}
function tickVoids(dt) {
  for (let i = G.voids.length - 1; i >= 0; i--) {
    const o = G.voids[i];
    o.t -= dt;
    if (o.t <= 0 || G.mode !== "play") {
      implode(o, 1);
      G.voids.splice(i, 1);
      continue;
    }
    const nx = o.x + o.vx * dt,
      nz = o.z + o.vz * dt,
      ny = o.y + o.vy * dt;
    if (G.F.cellAt(nx, nz) !== -1 && ny > 0.4 && ny < 8) {
      o.x = nx;
      o.y = ny;
      o.z = nz;
    } else {
      o.vx = o.vy = o.vz = 0;
    } /* se queda quieta al chocar y sigue atrayendo */
    o.tick -= dt;
    if (o.tick <= 0) {
      o.tick = 0.3;
      for (const e of foes(o.x, o.z, VOID_R)) {
        const dx = o.x - e.x,
          dz = o.z - e.z,
          l = Math.hypot(dx, dz) || 1;
        hitTo(
          e,
          o.dmg * 0.1,
          (dx / l) * Math.min(6, l * 2.2),
          (dz / l) * Math.min(6, l * 2.2),
          0,
          true,
        );
      }
    }
    o.m.position.set(o.x, o.y, o.z);
    o.m.children[1].rotation.set(G.time * 3, G.time * 2, 0);
    o.m.children[2].rotation.set(R90 + G.time * 2.4, 0, G.time * 3);
    const s = 1 + 0.08 * Math.sin(G.time * 20);
    o.m.scale.setScalar(s);
    if (Math.random() < dt * 60) {
      const a = Math.random() * TAU,
        r = 1.5 + Math.random() * 2,
        y = (Math.random() - 0.5) * 1.4;
      part(
        o.x + Math.sin(a) * r,
        o.y + y,
        o.z + Math.cos(a) * r,
        -Math.sin(a) * r * 2.2,
        -y * 2.2,
        -Math.cos(a) * r * 2.2,
        0xb070ff,
        0.09,
        0.42,
      );
    } /* chispas que caen hacia el centro */
  }
}
SALT.vacio = {
  n: "Colapso",
  i: "colapso",
  c: "#c89aff",
  mp: 15,
  cd: 2,
  f: () => {
    if (!G.voids.length) return false;
    for (const o of G.voids) implode(o, 1.5);
    G.voids = [];
    return true;
  },
};

// ---------- Ancla con cadena: garfio
function hookAlt(W, wd) {
  if (P.st < stC(28)) {
    sfx("no");
    P.tired = G.time;
    P.altCd = 0.3;
    return;
  }
  const t = rayAim(16);
  if (!t || !t.e) {
    sfx("no");
    P.altCd = 0.3;
    msg("Apunta a un enemigo para lanzar la cadena", "#d9cdb0");
    return;
  }
  P.st -= stC(28);
  P.stDelay = 0.6;
  P.altCd = (wd.altCd || 5) * (S.cdr || 1);
  P.an++;
  P.hook = { e: t.e, t: 0, W };
  P.inv = Math.max(P.inv, 0.6);
  sfx("gate");
  P.atk = null;
}
function tickHook(dt) {
  const h = P.hook;
  if (!h) return;
  h.t += dt;
  const e = h.e;
  if (!e || e.gone || !G.en.has(e.id) || h.t > 0.9 || P.down) {
    P.hook = null;
    return;
  }
  const dx = e.x - P.x,
    dz = e.z - P.z,
    l = Math.hypot(dx, dz),
    R = ET[e.t].r * e.sc + 1.1;
  for (let k = 0; k < 1; k += 0.08)
    part(
      P.x + dx * k,
      PW() + 1.3 + (T_h(e) * 0.6 - PW() - 1.3) * k,
      P.z + dz * k,
      0,
      0,
      0,
      0x9aa0a8,
      0.05,
      0.06,
    ); /* la cadena */
  if (l > R) {
    const v = Math.min(l - R, 26 * dt),
      x0 = P.x,
      z0 = P.z;
    slide(P, (dx / l) * v, (dz / l) * v, 0.42, lockedRoom());
    P.vx = P.vz = 0;
    P.inv = Math.max(P.inv, 0.2);
    if (Math.hypot(P.x - x0, P.z - z0) > v * 0.3) return;
  } /* si una pared lo frena, cae donde está */
  // llegada: golpe al suelo que aturde alrededor
  P.hook = null;
  P.vy = 3;
  P.y = Math.max(P.y, 0.01);
  sfx("slam");
  sfx("heavy");
  G.shake = Math.max(G.shake, 0.55);
  novaFx(P.x, P.z, 3.2, 1, 1);
  burst(P.x, 0.1, P.z, 26, 0x8a7a60, 4, 0.12, 0.8, 9, 1);
  for (const q of foes(P.x, P.z, 3.2)) strike(q, wDmg(h.W) * 0.8, h.W, 9, true);
}

// ---------- Hachón: Tajo sísmico. Garrote: Batazo
function altPay(W, wd, st) {
  if (P.st < stC(st)) {
    sfx("no");
    P.tired = G.time;
    P.altCd = 0.3;
    return false;
  }
  P.st -= stC(st);
  P.stDelay = 0.6;
  P.altCd = (wd.altCd || 6) * (S.cdr || 1);
  P.an++;
  P.atk = { t: 0, dur: 0.5, hd: 9, done: true, alt: 0 };
  return true;
}
function quakeAlt(W, wd) {
  if (!altPay(W, wd, 34)) return;
  const f = fwd(),
    l = Math.hypot(f[0], f[2]) || 1,
    dx = f[0] / l,
    dz = f[2] / l,
    L = 9,
    dmg = wDmg(W) * 1.1;
  sfx("slam");
  sfx("heavy");
  G.shake = Math.max(G.shake, 0.6);
  for (let s = 0.8; s < L; s += 0.45) {
    let x = P.x + dx * s,
      z = P.z + dz * s;
    if (G.F.cellAt(x, z) === -1) break;
    setTimeout(() => {
      burst(x, 0.1, z, 6, 0x8a7a60, 3.5, 0.12, 0.7, 9, 1);
      part(x, 0.05, z, 0, 2.5, 0, 0xff8a40, 0.25, 0.35);
    }, s * 28);
  }
  for (const e of G.en.values()) {
    if (e.st === ST_SPAWN) continue;
    const ex = e.x - P.x,
      ez = e.z - P.z,
      a = ex * dx + ez * dz,
      perp = Math.abs(ex * dz - ez * dx);
    if (a > 0 && a < L && perp < 1.1 + ET[e.t].r * e.sc)
      strike(e, dmg, W, 7, true);
  }
}
function batAlt(W, wd) {
  if (!altPay(W, wd, 28)) return;
  const f = Math.atan2(-Math.sin(P.yaw), -Math.cos(P.yaw));
  sfx("heavy");
  G.shake = Math.max(G.shake, 0.45);
  let n = 0;
  for (const e of G.en.values()) {
    if (e.st === ST_SPAWN) continue;
    const d = dist(e, P),
      R = ET[e.t].r * e.sc;
    if (d - R > (wd.rng || 3) * 1.15 * (S.reach || 1)) continue;
    if (
      d > R + 0.4 &&
      Math.abs(angDiff(Math.atan2(e.x - P.x, e.z - P.z), f)) > 0.9
    )
      continue;
    strike(e, wDmg(W) * 1.6, W, 32, true);
    burst(e.x, T_h(e) * 0.7, e.z, 16, 0xfff0c8, 4, 0.1, 0.5, 4);
    n++;
  }
  if (n) sfx("slam");
}

// ---------- red: los demás ven tus estandartes, discos y orbes
function foMesh(k) {
  if (k === "b") return flagMesh(0, 0);
  if (k === "d") return discMesh();
  return voidMesh();
}
function tickRemote(dt) {
  for (const [id, a] of G.allies) {
    const q = Net.peers.get(id),
      fo = q && q.p && Array.isArray(q.p.fo) ? q.p.fo.slice(0, 8) : [];
    let L = RFO.get(id);
    if (!L) {
      L = [];
      RFO.set(id, L);
    }
    while (
      L.length > fo.length ||
      L.some((o, j) => fo[j] && o.k !== fo[j][0])
    ) {
      const o = L.pop();
      free3(o.m);
    }
    while (L.length < fo.length) {
      const k = String(fo[L.length][0]);
      L.push({ k, m: foMesh(k) });
    }
    L.forEach((o, j) => {
      const p = fo[j],
        x = num(p[1], 0, 9999),
        y = num(p[2], -4, 20),
        z = num(p[3], 0, 9999);
      if (o.k === "b") o.m.position.set(x, 0, z);
      else {
        o.m.position.lerp(_v.set(x, y, z), 1 - Math.exp(-dt * 16));
        if (o.k === "d") o.m.rotation.set(R90 * 0.9, G.time * 24, 0);
        else {
          o.m.children[1].rotation.set(G.time * 3, G.time * 2, 0);
        }
      }
    });
  }
  for (const [id, L] of RFO)
    if (!G.allies.has(id)) {
      for (const o of L) free3(o.m);
      RFO.delete(id);
    }
}
function clearNew() {
  for (const o of [...G.flags, ...G.discs, ...G.voids]) free3(o.m);
  G.flags = [];
  G.discs = [];
  G.voids = [];
  for (const L of RFO.values()) for (const o of L) free3(o.m);
  RFO.clear();
  if (P) P.hook = null;
}

// ---------- enganches con el resto del juego
const TATK = { disco: discAtk, vacio: voidAtk };
{
  const aa0 = altAtk;
  altAtk = function (W, wd) {
    if (P.altCd > 0 || P.swap > 0) return;
    if (wd.alt === "plantar") return plantFlag(W, wd);
    if (wd.alt === "rebote") return discAlt(W, wd);
    if (wd.alt === "garfio") return hookAlt(W, wd);
    if (wd.alt === "tajo") return quakeAlt(W, wd);
    if (wd.alt === "batazo") return batAlt(W, wd);
    return aa0(W, wd);
  };
  const tp0 = tickPlayer;
  tickPlayer = function (dt) {
    tp0(dt);
    tickFlags(dt);
    tickDiscs(dt);
    tickVoids(dt);
    tickHook(dt);
    tickRemote(dt);
  };
  const cs0 = charState;
  charState = function () {
    const o = cs0(),
      r = (v) => Math.round(v * 10) / 10,
      fo = [
        ...G.flags.map((b) => ["b", r(b.x), 0, r(b.z)]),
        ...G.discs.map((d) => ["d", r(d.x), r(d.y), r(d.z)]),
        ...G.voids.map((v) => ["v", r(v.x), r(v.y), r(v.z)]),
      ];
    if (fo.length) o.fo = fo;
    return o;
  };
  const lf0 = loadFloor;
  loadFloor = function () {
    clearNew();
    return lf0.apply(this, arguments);
  };
  const tt0 = toTitle;
  toTitle = function () {
    clearNew();
    return tt0.apply(this, arguments);
  };
  const pv0 = poseVM;
  poseVM = function (dt, time, mv) {
    pv0(dt, time, mv);
    if (P && P.w[P.cur].b === "disco") {
      if (VM.off.disco) VM.off.disco.visible = false;
      if (G.discs.some((d) => !d.alt) && VM.w.disco) VM.w.disco.visible = false;
    }
  }; /* el disco no está en la mano mientras vuela */
}
