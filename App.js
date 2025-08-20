import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView
} from "react-native";
import axios from "axios";

const API_KEY = "f251c9dc";
const API_URL = "https://www.omdbapi.com/";

const categories = [
  { key: "batman", title: "Batman" },
  { key: "spiderman", title: "Spiderman" },
  { key: "avengers", title: "Avengers" },
  { key: "superman", title: "Superman" },
  { key: "harry", title: "Harry Potter" }
];

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState(categories[0].key);
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const fetchMovies = async (category, pageNumber = 1) => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${API_URL}?s=${category}&apikey=${API_KEY}&page=${pageNumber}`
      );
      if (res.data.Response === "True") {
        if (pageNumber === 1) {
          setMovies(res.data.Search);
        } else {
          setMovies((prev) => [...prev, ...res.data.Search]);
        }
      }
    } catch (err) {
      console.log(err);
    }
    setLoading(false);
  };

  const loadMore = () => {
    if (!loading) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchMovies(selectedCategory, nextPage);
    }
  };

  const changeCategory = (category) => {
    setSelectedCategory(category);
    setPage(1);
    setMovies([]);
    fetchMovies(category, 1);
  };

  useEffect(() => {
    fetchMovies(selectedCategory, 1);
  }, []);

  const renderMovie = ({ item }) => (
    <View style={styles.movieCard}>
      <Image
        source={{
          uri:
            item.Poster !== "N/A"
              ? item.Poster
              : "https://via.placeholder.com/150x220.png?text=No+Image"
        }}
        style={styles.poster}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>Netflix Clone</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryBar}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.key}
            style={[
              styles.categoryBtn,
              selectedCategory === cat.key && styles.categoryBtnActive
            ]}
            onPress={() => changeCategory(cat.key)}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === cat.key && styles.categoryTextActive
              ]}
            >
              {cat.title}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={movies}
        numColumns={3}
        renderItem={renderMovie}
        keyExtractor={(item) => item.imdbID}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={loading ? <ActivityIndicator size="large" color="red" /> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000", paddingTop: 40 },
  logo: { fontSize: 28, fontWeight: "bold", color: "red", textAlign: "center", marginBottom: 10 },
  categoryBar: { paddingHorizontal: 10, marginBottom: 10 },
  categoryBtn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, backgroundColor: "#222", marginRight: 8 },
  categoryBtnActive: { backgroundColor: "red" },
  categoryText: { color: "#fff", fontSize: 14 },
  categoryTextActive: { fontWeight: "bold" },
  movieCard: { flex: 1 / 3, padding: 4 },
  poster: { width: "100%", height: 180, borderRadius: 8 }
});
