@REM ----------------------------------------------------------------------------
@REM Licensed to the Apache Software Foundation (ASF)
@REM Maven Wrapper startup script for Windows
@REM ----------------------------------------------------------------------------

@IF "%__MVNW_ARG0_NAME__%"=="" (SET "__MVNW_ARG0_NAME__=%~nx0")
@SET __ MVNW_CMD=%~dp0
@SET "__MVNW_WRAPPER_JAR=%__MVNW_CMD__%.mvn\wrapper\maven-wrapper.jar"
@SET "__MVNW_WRAPPER_PROPS=%__MVNW_CMD__%.mvn\wrapper\maven-wrapper.properties"

@IF NOT EXIST "%__MVNW_WRAPPER_JAR__%" (
  @echo Downloading Maven Wrapper jar...
  @FOR /F "tokens=2 delims==" %%i IN ('findstr /i "wrapperUrl" "%__MVNW_WRAPPER_PROPS__%"') DO (
    @SET "__MVNW_WRAPPER_URL=%%i"
  )
  @powershell -Command "& { (New-Object Net.WebClient).DownloadFile('%__MVNW_WRAPPER_URL__%', '%__MVNW_WRAPPER_JAR__%') }"
)

@FOR /F "tokens=2 delims==" %%i IN ('findstr /i "distributionUrl" "%__MVNW_WRAPPER_PROPS__%"') DO (
  @SET "__MVNW_DIST_URL=%%i"
)

@"%JAVA_HOME%\bin\java.exe" ^
  -classpath "%__MVNW_WRAPPER_JAR__%" ^
  "-Dmaven.multiModuleProjectDirectory=%__MVNW_CMD__%" ^
  org.apache.maven.wrapper.MavenWrapperMain ^
  %* ^
  "-Dmaven.wrapper.distributionUrl=%__MVNW_DIST_URL__%"
