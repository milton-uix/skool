return (
  <>
    <div className={styles.container}>
      <motion.form
        key={shake}
        className={styles.form}
        onSubmit={handleSubmit}
        animate={shake ? { x: [0, -6, 6, -4, 4, 0], transition: { duration: 0.32 } } : undefined}
      >
        <h2 className={styles.greeting}>Hello Parent👋</h2>

        <input
          className={`${styles.input} ${error ? styles.inputError : ''}`}
          placeholder="Student ID"
          aria-label="Student ID"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
        />

        <div className={styles.passwordWrapper}>
          <input
            className={`${styles.input} ${error ? styles.inputError : ''}`}
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            aria-label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />

          {password.length > 0 && (
            <button
              type="button"
              className={styles.eyeButton}
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <img src={showPassword ? IconEyeOff : IconEye} alt="" />
            </button>
          )}
        </div>

        {error && <div className={styles.error} role="alert">{error}</div>}

        <button type="submit" className={styles.loginButton} disabled={!canLogin}>
          Login
        </button>
      </motion.form>
    </div>

    <p className={styles.hint}>Student ID: 1234 / Password: mom/dad</p>
  </>
);
