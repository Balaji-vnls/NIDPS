cmake_minimum_required(VERSION 3.10)
project(NIDPS VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

if(MSVC)
    add_compile_options(/W4 /O2)
else()
    add_compile_options(-Wall -Wextra -O3 -pthread)
endif()

set(SOURCES
    main.cpp
    nidps_core.cpp
    packet_capture.cpp
    malware_detector.cpp
    sandbox.cpp
    drl_framework.cpp
    database.cpp
)

set(HEADERS
    nidps_core.h
    packet_capture.h
    malware_detector.h
    sandbox.h
    drl_framework.h
    database.h
)

add_executable(nidps ${SOURCES} ${HEADERS})

if(UNIX AND NOT APPLE)
    target_link_libraries(nidps pthread)
endif()

install(TARGETS nidps DESTINATION bin)

set(CPACK_PROJECT_NAME ${PROJECT_NAME})
set(CPACK_PROJECT_VERSION ${PROJECT_VERSION})
include(CPack)
