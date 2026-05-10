package com.example.nexusauth.repo;
import com.example.nexusauth.dto.UserSummaryProjection;
import com.example.nexusauth.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    
    Optional<User> findByUsername(String username);
   
    @Query("SELECT u FROM User u LEFT JOIN FETCH u.tasks")
    List<User> findAllUsersWithTasks();
     
    @Query("SELECT u.id as id, u.username as username, u.role as role FROM User u")
    List<UserSummaryProjection> findAllUserSummaries();

}
